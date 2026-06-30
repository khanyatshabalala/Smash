from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView

from .views import (
    RegisterView,
    CustomTokenObtainPairView,
    ProfileView,
    PublicProfileView,
    UserSettingsView,
    UserSearchView,
    ChangePasswordView,
    DeactivateAccountView,
    DeleteAccountView,
)

urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', CustomTokenObtainPairView.as_view(), name='login'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('profile/', ProfileView.as_view(), name='profile'),
    path('profile/<int:user_id>/', PublicProfileView.as_view(), name='public-profile'),
    path('settings/', UserSettingsView.as_view(), name='user-settings'),
    path('search/', UserSearchView.as_view(), name='user-search'),
    path('change-password/', ChangePasswordView.as_view(), name='change-password'),
    path('deactivate/', DeactivateAccountView.as_view(), name='deactivate-account'),
    path('delete-account/', DeleteAccountView.as_view(), name='delete-account'),
]
