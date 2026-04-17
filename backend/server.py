from fastapi import FastAPI, APIRouter, HTTPException, Depends, UploadFile, File, Form
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional, Dict
import uuid
from datetime import datetime, timezone, timedelta
import jwt
import bcrypt
import random
import base64
from io import BytesIO
from PIL import Image
from emergentintegrations.llm.chat import LlmChat, UserMessage, ImageContent

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

JWT_SECRET = os.environ.get('JWT_SECRET', 'your-secret-key')
EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY', '')

app = FastAPI()
api_router = APIRouter(prefix="/api")
security = HTTPBearer()

class UserRegister(BaseModel):
    name: str
    email: EmailStr
    phone: str
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class SendOTP(BaseModel):
    phone: str

class VerifyOTP(BaseModel):
    phone: str
    otp_code: str

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    name: str
    email: str
    phone: str
    avatar: Optional[str] = None
    verified: bool = False
    created_at: datetime

class GroupCreate(BaseModel):
    name: str
    icon: str
    currency: str = "SAR"

class Group(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    name: str
    icon: str
    currency: str
    members: List[Dict]
    created_by: str
    created_at: datetime

class ExpenseCreate(BaseModel):
    group_id: str
    description: str
    amount: float
    paid_by: Optional[str] = None
    payers: Optional[List[Dict]] = None
    split_type: str
    split_details: List[Dict]
    date: Optional[str] = None

class Expense(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    group_id: str
    description: str
    amount: float
    paid_by: Optional[str] = None
    payers: Optional[List[Dict]] = None
    split_type: str
    split_details: List[Dict]
    date: str
    receipt_image: Optional[str] = None
    created_at: datetime

class DashboardSummary(BaseModel):
    you_owe: float
    owed_to_you: float
    total_groups: int
    recent_expenses: List[Dict]

def hash_password(password: str) -> str:
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(password.encode('utf-8'), salt).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_token(user_id: str) -> str:
    payload = {
        "user_id": user_id,
        "exp": datetime.now(timezone.utc) + timedelta(days=30)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm="HS256")

def decode_token(token: str) -> dict:
    try:
        return jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
    except:
        raise HTTPException(status_code=401, detail="Invalid token")

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    payload = decode_token(token)
    user = await db.users.find_one({"id": payload["user_id"]}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user

@api_router.post("/auth/register")
async def register(data: UserRegister):
    existing = await db.users.find_one({"email": data.email}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Email already exists")
    
    user_id = str(uuid.uuid4())
    user_doc = {
        "id": user_id,
        "name": data.name,
        "email": data.email,
        "phone": data.phone,
        "password_hash": hash_password(data.password),
        "avatar": None,
        "verified": False,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.users.insert_one(user_doc)
    token = create_token(user_id)
    return {"token": token, "user": {"id": user_id, "name": data.name, "email": data.email}}

@api_router.post("/auth/login")
async def login(data: UserLogin):
    user = await db.users.find_one({"email": data.email}, {"_id": 0})
    if not user or not verify_password(data.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_token(user["id"])
    return {"token": token, "user": {"id": user["id"], "name": user["name"], "email": user["email"]}}

@api_router.post("/auth/send-otp")
async def send_otp(data: SendOTP):
    otp_code = str(random.randint(1000, 9999))
    expires_at = datetime.now(timezone.utc) + timedelta(minutes=10)
    
    await db.otp_verifications.update_one(
        {"phone": data.phone},
        {"$set": {
            "phone": data.phone,
            "otp_code": otp_code,
            "expires_at": expires_at.isoformat(),
            "verified": False
        }},
        upsert=True
    )
    
    return {"message": "OTP sent", "otp": otp_code}

@api_router.post("/auth/verify-otp")
async def verify_otp(data: VerifyOTP):
    otp_doc = await db.otp_verifications.find_one({"phone": data.phone}, {"_id": 0})
    if not otp_doc:
        raise HTTPException(status_code=404, detail="OTP not found")
    
    if otp_doc["otp_code"] != data.otp_code:
        raise HTTPException(status_code=400, detail="Invalid OTP")
    
    expires_at = datetime.fromisoformat(otp_doc["expires_at"])
    if datetime.now(timezone.utc) > expires_at:
        raise HTTPException(status_code=400, detail="OTP expired")
    
    await db.otp_verifications.update_one(
        {"phone": data.phone},
        {"$set": {"verified": True}}
    )
    
    await db.users.update_one(
        {"phone": data.phone},
        {"$set": {"verified": True}}
    )
    
    return {"message": "Phone verified successfully"}

@api_router.get("/user/profile")
async def get_profile(user: dict = Depends(get_current_user)):
    return user

@api_router.post("/groups", response_model=Group)
async def create_group(data: GroupCreate, user: dict = Depends(get_current_user)):
    group_id = str(uuid.uuid4())
    group_doc = {
        "id": group_id,
        "name": data.name,
        "icon": data.icon,
        "currency": data.currency,
        "members": [{"id": user["id"], "name": user["name"], "avatar": user.get("avatar")}],
        "created_by": user["id"],
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.groups.insert_one(group_doc)
    
    group_doc["created_at"] = datetime.fromisoformat(group_doc["created_at"])
    return Group(**group_doc)

@api_router.get("/groups")
async def list_groups(user: dict = Depends(get_current_user)):
    groups = await db.groups.find(
        {"members.id": user["id"]},
        {"_id": 0}
    ).to_list(100)
    return groups

class AddMemberRequest(BaseModel):
    email: EmailStr

@api_router.post("/groups/{group_id}/members")
async def add_member(group_id: str, data: AddMemberRequest, user: dict = Depends(get_current_user)):
    group = await db.groups.find_one({"id": group_id}, {"_id": 0})
    if not group:
        raise HTTPException(status_code=404, detail="Group not found")
    
    new_member = await db.users.find_one({"email": data.email}, {"_id": 0})
    if not new_member:
        raise HTTPException(status_code=404, detail="User not found")
    
    if any(m["id"] == new_member["id"] for m in group["members"]):
        raise HTTPException(status_code=400, detail="Already a member")
    
    member_info = {"id": new_member["id"], "name": new_member["name"], "avatar": new_member.get("avatar")}
    await db.groups.update_one(
        {"id": group_id},
        {"$push": {"members": member_info}}
    )
    
    return {"message": "Member added", "member": member_info}

@api_router.get("/users/search")
async def search_users(q: str = "", user: dict = Depends(get_current_user)):
    if not q:
        return []
    users = await db.users.find(
        {"$or": [
            {"name": {"$regex": q, "$options": "i"}},
            {"email": {"$regex": q, "$options": "i"}}
        ]},
        {"_id": 0, "password_hash": 0}
    ).limit(10).to_list(10)
    return users

@api_router.get("/groups/{group_id}")
async def get_group(group_id: str, user: dict = Depends(get_current_user)):
    group = await db.groups.find_one({"id": group_id}, {"_id": 0})
    if not group:
        raise HTTPException(status_code=404, detail="Group not found")
    
    is_member = any(m["id"] == user["id"] for m in group["members"])
    if not is_member:
        raise HTTPException(status_code=403, detail="Not a member")
    
    expenses = await db.expenses.find({"group_id": group_id}, {"_id": 0}).to_list(100)
    
    balances = {}
    for member in group["members"]:
        balances[member["id"]] = 0.0
    
    for expense in expenses:
        payers = expense.get("payers")
        if payers:
            for split in expense["split_details"]:
                user_id = split["user_id"]
                split_amount = split["amount"]
                for payer in payers:
                    payer_id = payer["user_id"]
                    payer_share = payer["amount"] / expense["amount"]
                    owed = split_amount * payer_share
                    if user_id != payer_id:
                        if payer_id in balances:
                            balances[payer_id] += owed
                        if user_id in balances:
                            balances[user_id] -= owed
        else:
            paid_by = expense["paid_by"]
            for split in expense["split_details"]:
                user_id = split["user_id"]
                amount = split["amount"]
                if user_id != paid_by:
                    if paid_by in balances:
                        balances[paid_by] += amount
                    if user_id in balances:
                        balances[user_id] -= amount
    
    return {
        "group": group,
        "expenses": expenses,
        "balances": balances
    }

@api_router.post("/expenses", response_model=Expense)
async def create_expense(data: ExpenseCreate, user: dict = Depends(get_current_user)):
    group = await db.groups.find_one({"id": data.group_id}, {"_id": 0})
    if not group:
        raise HTTPException(status_code=404, detail="Group not found")
    
    payers = data.payers
    if not payers and data.paid_by:
        payers = [{"user_id": data.paid_by, "amount": data.amount}]
    elif not payers:
        payers = [{"user_id": user["id"], "amount": data.amount}]
    
    expense_id = str(uuid.uuid4())
    expense_doc = {
        "id": expense_id,
        "group_id": data.group_id,
        "description": data.description,
        "amount": data.amount,
        "paid_by": data.paid_by or (payers[0]["user_id"] if payers else user["id"]),
        "payers": payers,
        "split_type": data.split_type,
        "split_details": data.split_details,
        "date": data.date or datetime.now(timezone.utc).strftime("%Y-%m-%d"),
        "receipt_image": None,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.expenses.insert_one(expense_doc)
    
    expense_doc["created_at"] = datetime.fromisoformat(expense_doc["created_at"])
    return Expense(**expense_doc)

@api_router.get("/expenses")
async def list_expenses(user: dict = Depends(get_current_user)):
    user_groups = await db.groups.find(
        {"members.id": user["id"]},
        {"_id": 0, "id": 1}
    ).to_list(100)
    group_ids = [g["id"] for g in user_groups]
    
    expenses = await db.expenses.find(
        {"group_id": {"$in": group_ids}},
        {"_id": 0}
    ).sort("created_at", -1).limit(20).to_list(20)
    
    return expenses

@api_router.post("/expenses/scan-receipt")
async def scan_receipt(file: UploadFile = File(...)):
    try:
        contents = await file.read()
        image = Image.open(BytesIO(contents))
        
        buffered = BytesIO()
        image.save(buffered, format="PNG")
        image_base64 = base64.b64encode(buffered.getvalue()).decode('utf-8')
        
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"receipt-scan-{uuid.uuid4()}",
            system_message="You are a receipt scanner. Extract expense details from receipts. Return ONLY a JSON object with: amount (number), description (string), date (YYYY-MM-DD format). If you cannot read the receipt clearly, return: {\"error\": \"Cannot read receipt\"}. Do not include any markdown formatting or explanations, just the raw JSON."
        ).with_model("gemini", "gemini-3-flash-preview")
        
        image_content = ImageContent(image_base64=image_base64)
        user_message = UserMessage(
            text="Extract the amount, description, and date from this receipt.",
            file_contents=[image_content]
        )
        
        response = await chat.send_message(user_message)
        
        import json
        try:
            result = json.loads(response.strip().replace('```json', '').replace('```', '').strip())
            if "error" in result:
                raise HTTPException(status_code=400, detail=result["error"])
            return result
        except json.JSONDecodeError:
            return {"amount": 0, "description": response[:100], "date": datetime.now().strftime("%Y-%m-%d")}
    
    except Exception as e:
        logging.error(f"Receipt scan error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to scan receipt: {str(e)}")

@api_router.get("/dashboard/summary")
async def get_dashboard_summary(user: dict = Depends(get_current_user)):
    user_groups = await db.groups.find(
        {"members.id": user["id"]},
        {"_id": 0}
    ).to_list(100)
    group_ids = [g["id"] for g in user_groups]
    
    expenses = await db.expenses.find(
        {"group_id": {"$in": group_ids}},
        {"_id": 0}
    ).to_list(1000)
    
    you_owe = 0.0
    owed_to_you = 0.0
    
    for expense in expenses:
        payers = expense.get("payers")
        if payers:
            for split in expense["split_details"]:
                split_user = split["user_id"]
                split_amount = split["amount"]
                for payer in payers:
                    payer_id = payer["user_id"]
                    payer_share = payer["amount"] / expense["amount"]
                    owed = split_amount * payer_share
                    if split_user == user["id"] and payer_id != user["id"]:
                        you_owe += owed
                    elif payer_id == user["id"] and split_user != user["id"]:
                        owed_to_you += owed
        else:
            paid_by = expense["paid_by"]
            for split in expense["split_details"]:
                if split["user_id"] == user["id"] and paid_by != user["id"]:
                    you_owe += split["amount"]
                elif paid_by == user["id"] and split["user_id"] != user["id"]:
                    owed_to_you += split["amount"]
    
    recent = expenses[-10:] if len(expenses) > 10 else expenses
    recent.reverse()
    
    return DashboardSummary(
        you_owe=you_owe,
        owed_to_you=owed_to_you,
        total_groups=len(user_groups),
        recent_expenses=recent
    )

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()