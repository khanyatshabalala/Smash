from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from django.contrib.auth import get_user_model
from django.db.models import Q
from django.shortcuts import get_object_or_404

from .models import UserSettings
from .serializers import (
    UserSerializer,
    UserCreateSerializer,
    CustomTokenObtainPairSerializer,
    UserSettingsSerializer,
)

User = get_user_model()


class RegisterView(generics.CreateAPIView):
    """Register a new user and return user + tokens."""
    queryset = User.objects.all()
    serializer_class = UserCreateSerializer
    permission_classes = [permissions.AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()

        # Create default settings for the new user
        UserSettings.objects.get_or_create(user=user)

        return Response({
            'user': UserSerializer(user).data,
            **serializer._tokens,
        }, status=status.HTTP_201_CREATED)


class CustomTokenObtainPairView(APIView):
    """Login with email or cell number and return user + tokens."""
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = CustomTokenObtainPairSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        return Response(serializer.validated_data, status=status.HTTP_200_OK)


class ProfileView(APIView):
    """Get or update the current user's profile. Supports file upload for profile image."""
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
    """GET or PATCH user settings (theme, privacy, notifications, security)."""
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
    """Search for users by name, username, or cell number."""
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        query = self.request.query_params.get('q', '').strip()
        if not query or len(query) < 2:
            return User.objects.none()

        return User.objects.filter(
            Q(first_name__icontains=query) |
            Q(last_name__icontains=query) |
            Q(username__icontains=query) |
            Q(cell_number__icontains=query)
        ).exclude(id=self.request.user.id)[:20]


class PublicProfileView(APIView):
    """
    View another user's profile with privacy enforcement.
    Hides fields based on the target user's settings.
    Blocks access entirely if profile is private and you're not friends.
    """
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, user_id):
        from friends.models import Friendship

        target_user = get_object_or_404(User, id=user_id)

        # If viewing own profile, return full data
        if target_user == request.user:
            return Response(UserSerializer(target_user).data)

        settings, _ = UserSettings.objects.get_or_create(user=target_user)

        # Check friendship
        user1_id = min(request.user.id, target_user.id)
        user2_id = max(request.user.id, target_user.id)
        is_friend = Friendship.objects.filter(user1_id=user1_id, user2_id=user2_id).exists()

        # Profile visibility enforcement
        if settings.profile_visibility == 'private' and not is_friend:
            return Response(
                {'detail': 'This profile is private.'},
                status=status.HTTP_403_FORBIDDEN
            )
        if settings.profile_visibility == 'friends' and not is_friend:
            # Return only basic info
            return Response({
                'id': target_user.id,
                'first_name': target_user.first_name,
                'last_name': target_user.last_name,
                'profile_image': target_user.profile_image.url if target_user.profile_image else None,
                'visibility': 'friends_only',
            })

        # Build response with visibility enforcement
        data = UserSerializer(target_user).data

        # Hide fields based on settings
        if not settings.show_location:
            data['location'] = None
        if not settings.show_education:
            data['education'] = None
        if not settings.show_workplace:
            data['workplace'] = None

        # Add relationship info
        data['is_friend'] = is_friend

        return Response(data)


class ChangePasswordView(APIView):
    """Change the current user's password."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        current_password = request.data.get('current_password')
        new_password = request.data.get('new_password')

        if not current_password or not new_password:
            return Response(
                {'detail': 'Both current_password and new_password are required.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if not request.user.check_password(current_password):
            return Response(
                {'detail': 'Current password is incorrect.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if len(new_password) < 8:
            return Response(
                {'detail': 'New password must be at least 8 characters.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        request.user.set_password(new_password)
        request.user.save()
        return Response({'detail': 'Password changed successfully.'})


class DeactivateAccountView(APIView):
    """Deactivate the current user's account (soft delete — can be reactivated)."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        password = request.data.get('password')

        if not password or not request.user.check_password(password):
            return Response(
                {'detail': 'Password is required to deactivate your account.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        request.user.is_active = False
        request.user.save()
        return Response({'detail': 'Account deactivated. You can reactivate by logging in again.'})


class DeleteAccountView(APIView):
    """Permanently delete the current user's account and all associated data."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        password = request.data.get('password')

        if not password or not request.user.check_password(password):
            return Response(
                {'detail': 'Password is required to delete your account.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Delete the user — cascades to all related data
        request.user.delete()
        return Response({'detail': 'Account permanently deleted.'}, status=status.HTTP_204_NO_CONTENT)
