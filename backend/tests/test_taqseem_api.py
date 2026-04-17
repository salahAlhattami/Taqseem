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


class TestAddMemberToGroup:
    """NEW FEATURE: Add member to group via email search"""
    
    @pytest.fixture
    def auth_token(self):
        """Get auth token for authenticated requests"""
        login_response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": "ahmed@test.com",
            "password": "test123"
        })
        
        if login_response.status_code == 200:
            return login_response.json()["token"]
        pytest.skip("Could not get auth token")
    
    def test_search_users_by_email(self, auth_token):
        """Search for users by email to add to group"""
        headers = {"Authorization": f"Bearer {auth_token}"}
        
        # Search for sara_test2
        response = requests.get(f"{BASE_URL}/api/users/search?q=sara", headers=headers)
        
        assert response.status_code == 200, f"Search failed: {response.text}"
        data = response.json()
        
        assert isinstance(data, list)
        # Should find sara_test2@test.com
        sara_found = any(u.get("email") == "sara_test2@test.com" for u in data)
        print(f"✓ Search for 'sara' returned {len(data)} users, sara_test2 found: {sara_found}")
    
    def test_add_member_to_group(self, auth_token):
        """Add a member to a group via email"""
        headers = {"Authorization": f"Bearer {auth_token}"}
        
        # Create a new group for this test
        group_response = requests.post(f"{BASE_URL}/api/groups", json={
            "name": f"TEST_AddMember_{uuid.uuid4().hex[:6]}",
            "icon": "👥",
            "currency": "SAR"
        }, headers=headers)
        
        assert group_response.status_code == 200
        group_id = group_response.json()["id"]
        
        # Add sara_test2 to the group
        add_response = requests.post(f"{BASE_URL}/api/groups/{group_id}/members", json={
            "email": "sara_test2@test.com"
        }, headers=headers)
        
        assert add_response.status_code == 200, f"Add member failed: {add_response.text}"
        data = add_response.json()
        
        assert "member" in data
        assert data["member"]["name"] == "سارة"
        print(f"✓ Member added to group: {data['member']['name']}")
        
        # Verify member is in group
        group_details = requests.get(f"{BASE_URL}/api/groups/{group_id}", headers=headers)
        assert group_details.status_code == 200
        members = group_details.json()["group"]["members"]
        assert len(members) == 2, "Group should have 2 members now"
        print(f"✓ Group now has {len(members)} members")
    
    def test_add_duplicate_member_fails(self, auth_token):
        """Adding same member twice should fail"""
        headers = {"Authorization": f"Bearer {auth_token}"}
        
        # Create a new group
        group_response = requests.post(f"{BASE_URL}/api/groups", json={
            "name": f"TEST_DupMember_{uuid.uuid4().hex[:6]}",
            "icon": "👥",
            "currency": "SAR"
        }, headers=headers)
        
        assert group_response.status_code == 200
        group_id = group_response.json()["id"]
        
        # Add sara_test2 first time
        add_response1 = requests.post(f"{BASE_URL}/api/groups/{group_id}/members", json={
            "email": "sara_test2@test.com"
        }, headers=headers)
        assert add_response1.status_code == 200
        
        # Try to add again - should fail
        add_response2 = requests.post(f"{BASE_URL}/api/groups/{group_id}/members", json={
            "email": "sara_test2@test.com"
        }, headers=headers)
        assert add_response2.status_code == 400, "Should reject duplicate member"
        print("✓ Duplicate member correctly rejected")
    
    def test_add_nonexistent_user_fails(self, auth_token):
        """Adding non-existent user should fail"""
        headers = {"Authorization": f"Bearer {auth_token}"}
        
        # Create a new group
        group_response = requests.post(f"{BASE_URL}/api/groups", json={
            "name": f"TEST_NonExist_{uuid.uuid4().hex[:6]}",
            "icon": "👥",
            "currency": "SAR"
        }, headers=headers)
        
        assert group_response.status_code == 200
        group_id = group_response.json()["id"]
        
        # Try to add non-existent user
        add_response = requests.post(f"{BASE_URL}/api/groups/{group_id}/members", json={
            "email": "nonexistent@test.com"
        }, headers=headers)
        assert add_response.status_code == 404, "Should reject non-existent user"
        print("✓ Non-existent user correctly rejected")


class TestMultiPayerExpense:
    """NEW FEATURE: Multi-payer expense creation and display"""
    
    @pytest.fixture
    def auth_and_group_with_members(self):
        """Get auth token and create a group with multiple members"""
        # Login as ahmed
        login_response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": "ahmed@test.com",
            "password": "test123"
        })
        
        if login_response.status_code != 200:
            pytest.skip("Could not login")
        
        token = login_response.json()["token"]
        user_id = login_response.json()["user"]["id"]
        headers = {"Authorization": f"Bearer {token}"}
        
        # Create group
        group_response = requests.post(f"{BASE_URL}/api/groups", json={
            "name": f"TEST_MultiPayer_{uuid.uuid4().hex[:6]}",
            "icon": "🍽️",
            "currency": "SAR"
        }, headers=headers)
        
        assert group_response.status_code == 200
        group = group_response.json()
        
        # Add sara_test2 to the group
        add_response = requests.post(f"{BASE_URL}/api/groups/{group['id']}/members", json={
            "email": "sara_test2@test.com"
        }, headers=headers)
        
        if add_response.status_code != 200:
            pytest.skip("Could not add member to group")
        
        sara_id = add_response.json()["member"]["id"]
        
        return {
            "token": token,
            "user_id": user_id,
            "sara_id": sara_id,
            "group": group,
            "headers": headers
        }
    
    def test_create_multi_payer_expense(self, auth_and_group_with_members):
        """Create expense with multiple payers"""
        headers = auth_and_group_with_members["headers"]
        group = auth_and_group_with_members["group"]
        user_id = auth_and_group_with_members["user_id"]
        sara_id = auth_and_group_with_members["sara_id"]
        
        # Create expense with both ahmed and sara as payers
        payload = {
            "group_id": group["id"],
            "description": "TEST_MultiPayer_Dinner",
            "amount": 200.0,
            "payers": [
                {"user_id": user_id, "amount": 100.0},
                {"user_id": sara_id, "amount": 100.0}
            ],
            "paid_by": user_id,
            "split_type": "equal",
            "split_details": [
                {"user_id": user_id, "amount": 100.0},
                {"user_id": sara_id, "amount": 100.0}
            ]
        }
        
        response = requests.post(f"{BASE_URL}/api/expenses", json=payload, headers=headers)
        
        assert response.status_code == 200, f"Create multi-payer expense failed: {response.text}"
        data = response.json()
        
        assert "id" in data
        assert data["description"] == "TEST_MultiPayer_Dinner"
        assert data["amount"] == 200.0
        assert "payers" in data
        assert len(data["payers"]) == 2, "Should have 2 payers"
        print(f"✓ Multi-payer expense created: {data['description']} with {len(data['payers'])} payers")
        return data
    
    def test_multi_payer_expense_in_group_details(self, auth_and_group_with_members):
        """Verify multi-payer expense shows correctly in group details"""
        headers = auth_and_group_with_members["headers"]
        group = auth_and_group_with_members["group"]
        user_id = auth_and_group_with_members["user_id"]
        sara_id = auth_and_group_with_members["sara_id"]
        
        # Create multi-payer expense
        payload = {
            "group_id": group["id"],
            "description": "TEST_GroupDetails_MultiPayer",
            "amount": 300.0,
            "payers": [
                {"user_id": user_id, "amount": 200.0},
                {"user_id": sara_id, "amount": 100.0}
            ],
            "paid_by": user_id,
            "split_type": "equal",
            "split_details": [
                {"user_id": user_id, "amount": 150.0},
                {"user_id": sara_id, "amount": 150.0}
            ]
        }
        
        create_response = requests.post(f"{BASE_URL}/api/expenses", json=payload, headers=headers)
        assert create_response.status_code == 200
        
        # Get group details
        details_response = requests.get(f"{BASE_URL}/api/groups/{group['id']}", headers=headers)
        assert details_response.status_code == 200
        
        data = details_response.json()
        expenses = data["expenses"]
        
        # Find our expense
        multi_payer_expense = next((e for e in expenses if e["description"] == "TEST_GroupDetails_MultiPayer"), None)
        assert multi_payer_expense is not None, "Multi-payer expense not found in group details"
        assert "payers" in multi_payer_expense
        assert len(multi_payer_expense["payers"]) == 2
        print(f"✓ Multi-payer expense found in group details with {len(multi_payer_expense['payers'])} payers")
    
    def test_custom_split_expense(self, auth_and_group_with_members):
        """Create expense with custom split amounts"""
        headers = auth_and_group_with_members["headers"]
        group = auth_and_group_with_members["group"]
        user_id = auth_and_group_with_members["user_id"]
        sara_id = auth_and_group_with_members["sara_id"]
        
        # Create expense with custom split (not equal)
        payload = {
            "group_id": group["id"],
            "description": "TEST_CustomSplit",
            "amount": 150.0,
            "payers": [{"user_id": user_id, "amount": 150.0}],
            "paid_by": user_id,
            "split_type": "custom",
            "split_details": [
                {"user_id": user_id, "amount": 50.0},
                {"user_id": sara_id, "amount": 100.0}
            ]
        }
        
        response = requests.post(f"{BASE_URL}/api/expenses", json=payload, headers=headers)
        
        assert response.status_code == 200, f"Create custom split expense failed: {response.text}"
        data = response.json()
        
        assert data["split_type"] == "custom"
        assert len(data["split_details"]) == 2
        
        # Verify split amounts
        ahmed_split = next((s for s in data["split_details"] if s["user_id"] == user_id), None)
        sara_split = next((s for s in data["split_details"] if s["user_id"] == sara_id), None)
        
        assert ahmed_split["amount"] == 50.0
        assert sara_split["amount"] == 100.0
        print(f"✓ Custom split expense created: Ahmed owes 50, Sara owes 100")


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
