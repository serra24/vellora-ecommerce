from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
    TokenBlacklistView
)
from apps.users.views import (
    RegisterView,
    UserProfileView,
    ChangePasswordView,
    AddressViewSet
)

router = DefaultRouter()
router.register(r'addresses', AddressViewSet, basename='user-addresses')

urlpatterns = [
    # JWT Authentication Endpoints
    path('auth/register/', RegisterView.as_view(), name='auth-register'),
    path('auth/login/', TokenObtainPairView.as_view(), name='token-obtain-pair'),
    path('auth/refresh/', TokenRefreshView.as_view(), name='token-refresh'),
    path('auth/logout/', TokenBlacklistView.as_view(), name='token-blacklist'),
    path('auth/password/change/', ChangePasswordView.as_view(), name='auth-password-change'),

    # Profile & Address Book
    path('users/me/', UserProfileView.as_view(), name='user-me'),
    path('users/', include(router.urls)),
]
