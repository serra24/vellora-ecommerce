import pytest
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APIClient
from django.contrib.auth import get_user_model

User = get_user_model()

@pytest.fixture
def api_client():
    return APIClient()

@pytest.fixture
def create_user():
    def _create_user(email="testuser@example.com", password="StrongPassword123!"):
        return User.objects.create_user(
            email=email,
            password=password,
            first_name="Elena",
            last_name="Rostova"
        )
    return _create_user

@pytest.mark.django_db
class TestAuthenticationAPI:
    def test_user_registration_success(self, api_client):
        url = reverse('auth-register')
        payload = {
            "email": "newcustomer@example.com",
            "password": "SecurePassword2026!",
            "password_confirm": "SecurePassword2026!",
            "first_name": "Alexander",
            "last_name": "Vane",
            "phone_number": "+1234567890"
        }
        response = api_client.post(url, payload, format='json')
        assert response.status_code == status.HTTP_201_CREATED
        assert response.data['success'] is True
        assert 'tokens' in response.data['data']
        assert 'access' in response.data['data']['tokens']
        assert User.objects.filter(email="newcustomer@example.com").exists()

    def test_user_registration_password_mismatch(self, api_client):
        url = reverse('auth-register')
        payload = {
            "email": "mismatch@example.com",
            "password": "Password123!",
            "password_confirm": "DifferentPassword123!",
            "first_name": "Test",
            "last_name": "User"
        }
        response = api_client.post(url, payload, format='json')
        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert response.data['success'] is False

    def test_user_login_success(self, api_client, create_user):
        user = create_user(email="login@example.com", password="SecretPassword123!")
        url = reverse('token-obtain-pair')
        payload = {
            "email": "login@example.com",
            "password": "SecretPassword123!"
        }
        response = api_client.post(url, payload, format='json')
        assert response.status_code == status.HTTP_200_OK
        assert 'access' in response.data
        assert 'refresh' in response.data

    def test_user_login_invalid_credentials(self, api_client, create_user):
        create_user(email="valid@example.com", password="SecretPassword123!")
        url = reverse('token-obtain-pair')
        payload = {
            "email": "valid@example.com",
            "password": "WrongPassword!"
        }
        response = api_client.post(url, payload, format='json')
        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_authenticated_profile_access(self, api_client, create_user):
        user = create_user()
        url = reverse('user-me')

        # Unauthenticated request
        response = api_client.get(url)
        assert response.status_code == status.HTTP_401_UNAUTHORIZED

        # Authenticated request
        api_client.force_authenticate(user=user)
        response = api_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        assert response.data['data']['email'] == user.email
