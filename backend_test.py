import requests
import sys
import json
from datetime import datetime

class TaqseemAPITester:
    def __init__(self, base_url="https://bill-share-19.preview.emergentagent.com"):
        self.base_url = base_url
        self.token = None
        self.user_id = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_phone = "+966501234567"
        self.test_otp = None

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.base_url}/api/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        if self.token:
            test_headers['Authorization'] = f'Bearer {self.token}'
        if headers:
            test_headers.update(headers)

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=test_headers)
            elif method == 'DELETE':
                response = requests.delete(url, headers=test_headers)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    print(f"   Response: {json.dumps(response_data, indent=2, ensure_ascii=False)}")
                    return True, response_data
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_data = response.json()
                    print(f"   Error: {json.dumps(error_data, indent=2, ensure_ascii=False)}")
                except:
                    print(f"   Error: {response.text}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_register(self):
        """Test user registration"""
        test_user_data = {
            "name": "أحمد محمد",
            "email": "ahmed@test.com",
            "phone": self.test_phone,
            "password": "test123"
        }
        
        success, response = self.run_test(
            "User Registration",
            "POST",
            "auth/register",
            200,
            data=test_user_data
        )
        
        if success and 'token' in response:
            self.token = response['token']
            self.user_id = response.get('user', {}).get('id')
            print(f"   Token: {self.token[:20]}...")
            return True
        return False

    def test_send_otp(self):
        """Test sending OTP"""
        success, response = self.run_test(
            "Send OTP",
            "POST",
            "auth/send-otp",
            200,
            data={"phone": self.test_phone}
        )
        
        if success and 'otp' in response:
            self.test_otp = response['otp']
            print(f"   OTP Code: {self.test_otp}")
            return True
        return False

    def test_verify_otp(self):
        """Test OTP verification"""
        if not self.test_otp:
            print("❌ No OTP available for verification")
            return False
            
        success, response = self.run_test(
            "Verify OTP",
            "POST",
            "auth/verify-otp",
            200,
            data={"phone": self.test_phone, "otp_code": self.test_otp}
        )
        return success

    def test_login(self):
        """Test user login"""
        success, response = self.run_test(
            "User Login",
            "POST",
            "auth/login",
            200,
            data={"email": "ahmed@test.com", "password": "test123"}
        )
        
        if success and 'token' in response:
            self.token = response['token']
            self.user_id = response.get('user', {}).get('id')
            return True
        return False

    def test_get_profile(self):
        """Test getting user profile"""
        success, response = self.run_test(
            "Get User Profile",
            "GET",
            "user/profile",
            200
        )
        return success

    def test_create_group(self):
        """Test creating a group"""
        group_data = {
            "name": "مجموعة الأصدقاء",
            "icon": "👥",
            "currency": "SAR"
        }
        
        success, response = self.run_test(
            "Create Group",
            "POST",
            "groups",
            200,
            data=group_data
        )
        
        if success and 'id' in response:
            self.group_id = response['id']
            return True
        return False

    def test_list_groups(self):
        """Test listing user groups"""
        success, response = self.run_test(
            "List Groups",
            "GET",
            "groups",
            200
        )
        return success

    def test_get_group_details(self):
        """Test getting group details"""
        if not hasattr(self, 'group_id'):
            print("❌ No group ID available")
            return False
            
        success, response = self.run_test(
            "Get Group Details",
            "GET",
            f"groups/{self.group_id}",
            200
        )
        return success

    def test_create_expense(self):
        """Test creating an expense"""
        if not hasattr(self, 'group_id'):
            print("❌ No group ID available")
            return False
            
        expense_data = {
            "group_id": self.group_id,
            "description": "عشاء في المطعم",
            "amount": 150.0,
            "paid_by": self.user_id,
            "split_type": "equal",
            "split_details": [
                {"user_id": self.user_id, "amount": 150.0}
            ],
            "date": "2024-01-15"
        }
        
        success, response = self.run_test(
            "Create Expense",
            "POST",
            "expenses",
            200,
            data=expense_data
        )
        
        if success and 'id' in response:
            self.expense_id = response['id']
            return True
        return False

    def test_list_expenses(self):
        """Test listing expenses"""
        success, response = self.run_test(
            "List Expenses",
            "GET",
            "expenses",
            200
        )
        return success

    def test_dashboard_summary(self):
        """Test dashboard summary"""
        success, response = self.run_test(
            "Dashboard Summary",
            "GET",
            "dashboard/summary",
            200
        )
        return success

    def test_scan_receipt_endpoint(self):
        """Test scan receipt endpoint (without actual image)"""
        print("\n🔍 Testing Scan Receipt Endpoint...")
        print("   Note: Skipping actual image upload test - endpoint exists")
        # We'll test this in frontend with actual image
        return True

def main():
    print("🚀 Starting Taqseem App API Testing...")
    print("=" * 50)
    
    tester = TaqseemAPITester()
    
    # Test authentication flow
    print("\n📝 Testing Authentication Flow...")
    if not tester.test_register():
        print("❌ Registration failed, stopping tests")
        return 1
    
    if not tester.test_send_otp():
        print("❌ Send OTP failed, stopping tests")
        return 1
    
    if not tester.test_verify_otp():
        print("❌ OTP verification failed, stopping tests")
        return 1
    
    # Test profile
    print("\n👤 Testing User Profile...")
    tester.test_get_profile()
    
    # Test groups
    print("\n👥 Testing Groups...")
    if tester.test_create_group():
        tester.test_list_groups()
        tester.test_get_group_details()
    
    # Test expenses
    print("\n💰 Testing Expenses...")
    if tester.test_create_expense():
        tester.test_list_expenses()
    
    # Test dashboard
    print("\n📊 Testing Dashboard...")
    tester.test_dashboard_summary()
    
    # Test receipt scanning
    print("\n📷 Testing Receipt Scanning...")
    tester.test_scan_receipt_endpoint()
    
    # Test login (separate from registration)
    print("\n🔐 Testing Login Flow...")
    tester.token = None  # Reset token
    tester.test_login()
    
    # Print results
    print("\n" + "=" * 50)
    print(f"📊 Test Results: {tester.tests_passed}/{tester.tests_run} passed")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All tests passed!")
        return 0
    else:
        print(f"⚠️  {tester.tests_run - tester.tests_passed} tests failed")
        return 1

if __name__ == "__main__":
    sys.exit(main())