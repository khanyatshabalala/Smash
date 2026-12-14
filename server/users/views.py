from datetime import timedelta

from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from django.contrib.auth import get_user_model
from django.db.models import Q
from django.shortcuts import get_object_or_404
from django.utils import timezone
from decouple import config

from .models import UserSettings
from .serializers import (
    UserSerializer,
    UserCreateSerializer,
    LoginSerializer,
    UserSettingsSerializer,
    ForgotPasswordSerializer,
    ResetPasswordSerializer,
    VerifyEmailSerializer,
)
from .email import (
    generate_token,
    send_verification_email,
    send_password_reset_email,
)

User = get_user_model()

FRONTEND_URL = config('FRONTEND_URL', default='http://localhost:5173')


class RegisterView(generics.CreateAPIView):
    """Register with email — sends verification email."""
    queryset = User.objects.all()
    serializer_class = UserCreateSerializer
    permission_classes = [permissions.AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()

        UserSettings.objects.get_or_create(user=user)

        # Send verification email
        send_verification_email(user, user.email_verification_token, FRONTEND_URL)

        return Response({
            'user': UserSerializer(user).data,
            **serializer._tokens,
            'message': 'Account created. Please check your email to verify your account.',
        }, status=status.HTTP_201_CREATED)


class LoginView(APIView):
    """Login with email + password."""
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        return Response(serializer.validated_data, status=status.HTTP_200_OK)


class VerifyEmailView(APIView):
    """GET /auth/verify-email/?token=... — verify email address."""
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        token = request.query_params.get('token', '')
        serializer = VerifyEmailSerializer(data={'token': token})
        serializer.is_valid(raise_exception=True)

        user = serializer._user
        user.is_email_verified = True
        user.email_verification_token = ''
        user.save(update_fields=['is_email_verified', 'email_verification_token'])

        return Response({'detail': 'Email verified successfully.'})


class ResendVerificationView(APIView):
    """POST — resend verification email to the logged-in user."""

    def post(self, request):
        if request.user.is_email_verified:
            return Response({'detail': 'Email already verified.'}, status=status.HTTP_400_BAD_REQUEST)

        token = generate_token()
        request.user.email_verification_token = token
        request.user.save(update_fields=['email_verification_token'])
        send_verification_email(request.user, token, FRONTEND_URL)

        return Response({'detail': 'Verification email sent.'})


class ForgotPasswordView(APIView):
    """POST {email} — send password reset email."""
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = ForgotPasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        user = getattr(serializer, '_user', None)
        if user:
            token = generate_token()
            user.password_reset_token = token
            user.password_reset_expires = timezone.now() + timedelta(hours=1)
            user.save(update_fields=['password_reset_token', 'password_reset_expires'])
            send_password_reset_email(user, token, FRONTEND_URL)

        # Always return success to avoid email enumeration
        return Response({'detail': 'If this email is registered, a reset link has been sent.'})


class ResetPasswordView(APIView):
    """POST {token, new_password} — set new password."""
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = ResetPasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        user = serializer._user
        user.set_password(serializer.validated_data['new_password'])
        user.password_reset_token = ''
        user.password_reset_expires = None
        user.save(update_fields=['password', 'password_reset_token', 'password_reset_expires'])

        return Response({'detail': 'Password reset successfully. You can now log in.'})


class ProfileView(APIView):
    """Get or update the current user's profile."""
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get(self, request):
        serializer = UserSerializer(request.user)
        return Response(serializer.data)

    def patch(self, request):
        serializer = UserSerializer(request.user, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)


class UserSettingsView(APIView):
    """GET or PATCH user settings."""
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        settings, _ = UserSettings.objects.get_or_create(user=request.user)
        serializer = UserSettingsSerializer(settings)
        return Response(serializer.data)

    def patch(self, request):
        settings, _ = UserSettings.objects.get_or_create(user=request.user)
        serializer = UserSettingsSerializer(settings, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)


class UserSearchView(generics.ListAPIView):
    """Search users by name or email."""
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        query = self.request.query_params.get('q', '').strip()
        if not query or len(query) < 2:
            return User.objects.none()
        return User.objects.filter(
            Q(first_name__icontains=query) |
            Q(last_name__icontains=query) |
            Q(email__icontains=query)
        ).filter(is_active=True).exclude(id=self.request.user.id)[:20]


class PublicProfileView(APIView):
    """View another user's profile with privacy enforcement."""
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, user_id):
        from friends.models import Friendship
        target_user = get_object_or_404(User, id=user_id)

        if target_user == request.user:
            return Response(UserSerializer(target_user).data)

        settings, _ = UserSettings.objects.get_or_create(user=target_user)
        user1_id = min(request.user.id, target_user.id)
        user2_id = max(request.user.id, target_user.id)
        is_friend = Friendship.objects.filter(user1_id=user1_id, user2_id=user2_id).exists()

        if settings.profile_visibility == 'private' and not is_friend:
            return Response({'detail': 'This profile is private.'}, status=status.HTTP_403_FORBIDDEN)

        if settings.profile_visibility == 'friends' and not is_friend:
            return Response({
                'id': target_user.id,
                'first_name': target_user.first_name,
                'last_name': target_user.last_name,
                'profile_image': target_user.profile_image.url if target_user.profile_image else None,
                'visibility': 'friends_only',
            })

        data = UserSerializer(target_user).data
        if not settings.show_location: data['location'] = None
        if not settings.show_education: data['education'] = None
        if not settings.show_workplace: data['workplace'] = None
        data['is_friend'] = is_friend
        return Response(data)


class ChangePasswordView(APIView):
    """Change the current user's password."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        current_password = request.data.get('current_password')
        new_password = request.data.get('new_password')

        if not current_password or not new_password:
            return Response({'detail': 'Both current_password and new_password are required.'}, status=400)

        if not request.user.check_password(current_password):
            return Response({'detail': 'Current password is incorrect.'}, status=400)

        if len(new_password) < 8:
            return Response({'detail': 'New password must be at least 8 characters.'}, status=400)

        request.user.set_password(new_password)
        request.user.save()
        return Response({'detail': 'Password changed successfully.'})


class DeactivateAccountView(APIView):
    """Deactivate account (soft delete)."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        password = request.data.get('password')
        if not password or not request.user.check_password(password):
            return Response({'detail': 'Password required to deactivate account.'}, status=400)
        request.user.is_active = False
        request.user.save()
        return Response({'detail': 'Account deactivated.'})


class DeleteAccountView(APIView):
    """Permanently delete account."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        password = request.data.get('password')
        if not password or not request.user.check_password(password):
            return Response({'detail': 'Password required to delete account.'}, status=400)
        request.user.delete()
        return Response({'detail': 'Account permanently deleted.'}, status=status.HTTP_204_NO_CONTENT)
