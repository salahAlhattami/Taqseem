"""
Taqseem (Bill Splitting) App - Backend API Tests
Tests cover: Authentication, OTP, Groups, Expenses, Dashboard
"""
import pytest
import requests
import os
import uuid

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')

# Test data with unique identifiers
TEST_USER_PREFIX = f"TEST_{uuid.uuid4().hex[:8]}"


class TestHealthAndBasics:
    """Basic API health checks"""
    
    def test_api_base_accessible(self):
        """Verify API is accessible"""
        response = requests.get(f"{BASE_URL}/api/user/profile", headers={"Authorization": "Bearer invalid"})
        # Should return 401 for invalid token, not 500
        assert response.status_code in [401, 404], f"API not accessible: {response.status_code}"
        print("✓ API is accessible")


class TestAuthRegistration:
    """User registration flow tests"""
    
    def test_register_new_user(self):
        """Register a new user with unique email"""
        unique_email = f"{TEST_USER_PREFIX}@test.com"
        payload = {
            "name": "Test User",
            "email": unique_email,
            "phone": f"+966{uuid.uuid4().hex[:9]}",
            "password": "test123456"
        }
        response = requests.post(f"{BASE_URL}/api/auth/register", json=payload)
        
        assert response.status_code == 200, f"Registration failed: {response.text}"
        data = response.json()
        
        # Validate response structure
        assert "token" in data, "Token missing in response"
        assert "user" in data, "User data missing in response"
        assert data["user"]["email"] == unique_email
        assert data["user"]["name"] == "Test User"
        assert len(data["token"]) > 0
        print(f"✓ User registered: {unique_email}")
        
        # Store for cleanup
        return data
    
    def test_register_duplicate_email_fails(self):
        """Registering with existing email should fail with 400"""
        # First register
        unique_email = f"{TEST_USER_PREFIX}_dup@test.com"
        payload = {
            "name": "First User",
            "email": unique_email,
            "phone": f"+966{uuid.uuid4().hex[:9]}",
            "password": "test123456"
        }
        response1 = requests.post(f"{BASE_URL}/api/auth/register", json=payload)
        assert response1.status_code == 200
        
        # Try duplicate
        payload["name"] = "Second User"
        response2 = requests.post(f"{BASE_URL}/api/auth/register", json=payload)
        assert response2.status_code == 400, "Should reject duplicate email"
        print("✓ Duplicate email correctly rejected")


class TestAuthLogin:
    """User login flow tests"""
    
    def test_login_with_existing_user(self):
        """Login with test credentials from test_credentials.md"""
        payload = {
            "email": "ahmed@test.com",
            "password": "test123"
        }
        response = requests.post(f"{BASE_URL}/api/auth/login", json=payload)
        
        # If user doesn't exist, create it first
        if response.status_code == 401:
            # Create the test user
            reg_payload = {
                "name": "Ahmed Test",
                "email": "ahmed@test.com",
                "phone": "+966501234567",
                "password": "test123"
            }
            reg_response = requests.post(f"{BASE_URL}/api/auth/register", json=reg_payload)
            if reg_response.status_code == 200:
                response = requests.post(f"{BASE_URL}/api/auth/login", json=payload)
            elif reg_response.status_code == 400:
                # User exists but wrong password - skip
                pytest.skip("Test user exists with different password")
        
        assert response.status_code == 200, f"Login failed: {response.text}"
        data = response.json()
        
        assert "token" in data
        assert "user" in data
        assert data["user"]["email"] == "ahmed@test.com"
        print("✓ Login successful")
        return data
    
    def test_login_invalid_credentials(self):
        """Login with wrong password should fail"""
        payload = {
            "email": "nonexistent@test.com",
            "password": "wrongpassword"
        }
        response = requests.post(f"{BASE_URL}/api/auth/login", json=payload)
        assert response.status_code == 401, "Should reject invalid credentials"
        print("✓ Invalid credentials correctly rejected")


class TestOTPFlow:
    """OTP send and verify tests"""
    
    def test_send_otp(self):
        """Send OTP to phone number"""
        payload = {"phone": "+966501234567"}
        response = requests.post(f"{BASE_URL}/api/auth/send-otp", json=payload)
        
        assert response.status_code == 200, f"Send OTP failed: {response.text}"
        data = response.json()
        
        assert "otp" in data, "OTP code should be returned for testing"
        assert len(data["otp"]) == 4, "OTP should be 4 digits"
        print(f"✓ OTP sent: {data['otp']}")
        return data["otp"]
    
    def test_verify_otp_success(self):
        """Verify OTP with correct code"""
        phone = f"+966{uuid.uuid4().hex[:9]}"
        
        # Send OTP first
        send_response = requests.post(f"{BASE_URL}/api/auth/send-otp", json={"phone": phone})
        assert send_response.status_code == 200
        otp_code = send_response.json()["otp"]
        
        # Verify OTP
        verify_response = requests.post(f"{BASE_URL}/api/auth/verify-otp", json={
            "phone": phone,
            "otp_code": otp_code
        })
        
        assert verify_response.status_code == 200, f"OTP verification failed: {verify_response.text}"
        print("✓ OTP verified successfully")
    
    def test_verify_otp_wrong_code(self):
        """Verify OTP with wrong code should fail"""
        phone = f"+966{uuid.uuid4().hex[:9]}"
        
        # Send OTP first
        requests.post(f"{BASE_URL}/api/auth/send-otp", json={"phone": phone})
        
        # Verify with wrong code
        verify_response = requests.post(f"{BASE_URL}/api/auth/verify-otp", json={
            "phone": phone,
            "otp_code": "0000"
        })
        
        assert verify_response.status_code == 400, "Should reject wrong OTP"
        print("✓ Wrong OTP correctly rejected")


class TestGroupsCRUD:
    """Group creation and management tests"""
    
    @pytest.fixture
    def auth_token(self):
        """Get auth token for authenticated requests"""
        # Try login first
        login_response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": "ahmed@test.com",
            "password": "test123"
        })
        
        if login_response.status_code == 200:
            return login_response.json()["token"]
        
        # Create user if doesn't exist
        reg_response = requests.post(f"{BASE_URL}/api/auth/register", json={
            "name": "Ahmed Test",
            "email": "ahmed@test.com",
            "phone": "+966501234567",
            "password": "test123"
        })
        
        if reg_response.status_code == 200:
            return reg_response.json()["token"]
        
        pytest.skip("Could not get auth token")
    
    def test_create_group(self, auth_token):
        """Create a new group"""
        headers = {"Authorization": f"Bearer {auth_token}"}
        payload = {
            "name": f"TEST_Group_{uuid.uuid4().hex[:6]}",
            "icon": "🏠",
            "currency": "SAR"
        }
        
        response = requests.post(f"{BASE_URL}/api/groups", json=payload, headers=headers)
        
        assert response.status_code == 200, f"Create group failed: {response.text}"
        data = response.json()
        
        assert "id" in data
        assert data["name"] == payload["name"]
        assert data["icon"] == "🏠"
        assert data["currency"] == "SAR"
        assert len(data["members"]) >= 1, "Creator should be a member"
        print(f"✓ Group created: {data['name']}")
        return data
    
    def test_list_groups(self, auth_token):
        """List user's groups"""
        headers = {"Authorization": f"Bearer {auth_token}"}
        
        response = requests.get(f"{BASE_URL}/api/groups", headers=headers)
        
        assert response.status_code == 200, f"List groups failed: {response.text}"
        data = response.json()
        
        assert isinstance(data, list)
        print(f"✓ Listed {len(data)} groups")
    
    def test_get_group_details(self, auth_token):
        """Get specific group details"""
        headers = {"Authorization": f"Bearer {auth_token}"}
        
        # Create a group first
        create_response = requests.post(f"{BASE_URL}/api/groups", json={
            "name": f"TEST_Details_{uuid.uuid4().hex[:6]}",
            "icon": "✈️",
            "currency": "SAR"
        }, headers=headers)
        
        assert create_response.status_code == 200
        group_id = create_response.json()["id"]
        
        # Get details
        response = requests.get(f"{BASE_URL}/api/groups/{group_id}", headers=headers)
        
        assert response.status_code == 200, f"Get group failed: {response.text}"
        data = response.json()
        
        assert "group" in data
        assert "expenses" in data
        assert "balances" in data
        assert data["group"]["id"] == group_id
        print(f"✓ Got group details: {data['group']['name']}")


class TestExpensesCRUD:
    """Expense creation and management tests"""
    
    @pytest.fixture
    def auth_and_group(self):
        """Get auth token and create a group for expense tests"""
        # Get token
        login_response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": "ahmed@test.com",
            "password": "test123"
        })
        
        if login_response.status_code != 200:
            reg_response = requests.post(f"{BASE_URL}/api/auth/register", json={
                "name": "Ahmed Test",
                "email": "ahmed@test.com",
                "phone": "+966501234567",
                "password": "test123"
            })
            if reg_response.status_code == 200:
                token = reg_response.json()["token"]
                user_id = reg_response.json()["user"]["id"]
            else:
                pytest.skip("Could not get auth")
        else:
            token = login_response.json()["token"]
            user_id = login_response.json()["user"]["id"]
        
        headers = {"Authorization": f"Bearer {token}"}
        
        # Create group
        group_response = requests.post(f"{BASE_URL}/api/groups", json={
            "name": f"TEST_Expense_Group_{uuid.uuid4().hex[:6]}",
            "icon": "🍽️",
            "currency": "SAR"
        }, headers=headers)
        
        assert group_response.status_code == 200
        group = group_response.json()
        
        return {"token": token, "user_id": user_id, "group": group, "headers": headers}
    
    def test_create_expense(self, auth_and_group):
        """Create a new expense"""
        headers = auth_and_group["headers"]
        group = auth_and_group["group"]
        user_id = auth_and_group["user_id"]
        
        payload = {
            "group_id": group["id"],
            "description": "TEST_Dinner",
            "amount": 150.50,
            "paid_by": user_id,
            "split_type": "equal",
            "split_details": [{"user_id": user_id, "amount": 150.50}]
        }
        
        response = requests.post(f"{BASE_URL}/api/expenses", json=payload, headers=headers)
        
        assert response.status_code == 200, f"Create expense failed: {response.text}"
        data = response.json()
        
        assert "id" in data
        assert data["description"] == "TEST_Dinner"
        assert data["amount"] == 150.50
        assert data["group_id"] == group["id"]
        print(f"✓ Expense created: {data['description']} - {data['amount']} SAR")
        return data
    
    def test_list_expenses(self, auth_and_group):
        """List user's expenses"""
        headers = auth_and_group["headers"]
        
        response = requests.get(f"{BASE_URL}/api/expenses", headers=headers)
        
        assert response.status_code == 200, f"List expenses failed: {response.text}"
        data = response.json()
        
        assert isinstance(data, list)
        print(f"✓ Listed {len(data)} expenses")


class TestDashboard:
    """Dashboard summary tests"""
    
    @pytest.fixture
    def auth_token(self):
        """Get auth token"""
        login_response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": "ahmed@test.com",
            "password": "test123"
        })
        
        if login_response.status_code == 200:
            return login_response.json()["token"]
        
        reg_response = requests.post(f"{BASE_URL}/api/auth/register", json={
            "name": "Ahmed Test",
            "email": "ahmed@test.com",
            "phone": "+966501234567",
            "password": "test123"
        })
        
        if reg_response.status_code == 200:
            return reg_response.json()["token"]
        
        pytest.skip("Could not get auth token")
    
    def test_get_dashboard_summary(self, auth_token):
        """Get dashboard summary"""
        headers = {"Authorization": f"Bearer {auth_token}"}
        
        response = requests.get(f"{BASE_URL}/api/dashboard/summary", headers=headers)
        
        assert response.status_code == 200, f"Dashboard failed: {response.text}"
        data = response.json()
        
        assert "you_owe" in data
        assert "owed_to_you" in data
        assert "total_groups" in data
        assert "recent_expenses" in data
        assert isinstance(data["you_owe"], (int, float))
        assert isinstance(data["owed_to_you"], (int, float))
        print(f"✓ Dashboard: You owe {data['you_owe']}, Owed to you {data['owed_to_you']}, Groups: {data['total_groups']}")


class TestUserProfile:
    """User profile tests"""
    
    def test_get_profile_authenticated(self):
        """Get user profile with valid token"""
        # Get token
        login_response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": "ahmed@test.com",
            "password": "test123"
        })
        
        if login_response.status_code != 200:
            reg_response = requests.post(f"{BASE_URL}/api/auth/register", json={
                "name": "Ahmed Test",
                "email": "ahmed@test.com",
                "phone": "+966501234567",
                "password": "test123"
            })
            if reg_response.status_code == 200:
                token = reg_response.json()["token"]
            else:
                pytest.skip("Could not get auth")
        else:
            token = login_response.json()["token"]
        
        headers = {"Authorization": f"Bearer {token}"}
        response = requests.get(f"{BASE_URL}/api/user/profile", headers=headers)
        
        assert response.status_code == 200, f"Profile failed: {response.text}"
        data = response.json()
        
        assert "id" in data
        assert "name" in data
        assert "email" in data
        assert data["email"] == "ahmed@test.com"
        print(f"✓ Profile retrieved: {data['name']} ({data['email']})")
    
    def test_get_profile_unauthenticated(self):
        """Get profile without token should fail"""
        response = requests.get(f"{BASE_URL}/api/user/profile")
        assert response.status_code in [401, 403], "Should require authentication"
        print("✓ Unauthenticated profile access correctly rejected")


class TestUserSearch:
    """User search tests"""
    
    def test_search_users(self):
        """Search for users by name/email"""
        # Get token
        login_response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": "ahmed@test.com",
            "password": "test123"
        })
        
        if login_response.status_code != 200:
            pytest.skip("Need authenticated user for search")
        
        token = login_response.json()["token"]
        headers = {"Authorization": f"Bearer {token}"}
        
        response = requests.get(f"{BASE_URL}/api/users/search?q=ahmed", headers=headers)
        
        assert response.status_code == 200, f"Search failed: {response.text}"
        data = response.json()
        
        assert isinstance(data, list)
        print(f"✓ Search returned {len(data)} users")


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
