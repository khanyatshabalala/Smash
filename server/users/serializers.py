from rest_framework import serializers
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import get_user_model
from django.db.models import Q

from .models import UserSettings

User = get_user_model()


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = [
            'id', 'username', 'first_name', 'last_name', 'email',
            'cell_number', 'date_of_birth', 'gender', 'bio',
            'profile_image', 'location', 'education', 'workplace',
            'interests', 'is_email_verified', 'created_at',
        ]
        read_only_fields = ['id', 'created_at', 'is_email_verified']


class UserSettingsSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserSettings
        fields = [
            'profile_visibility', 'show_location', 'show_education', 'show_workplace',
            'show_online_status', 'allow_tagging',
            'like_notifications', 'comment_notifications', 'friend_request_notifications',
            'match_notifications', 'message_notifications', 'email_notifications',
            'two_factor_auth', 'login_alerts', 'theme',
        ]


class UserCreateSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)
    username = serializers.CharField(required=False)

    class Meta:
        model = User
        fields = [
            'username', 'first_name', 'last_name', 'email',
            'cell_number', 'date_of_birth', 'gender', 'password',
        ]

    def validate(self, attrs):
        # Auto-generate username from email if not provided
        if not attrs.get('username'):
            attrs['username'] = attrs['email'].split('@')[0]
        return attrs

    def create(self, validated_data):
        from .email import generate_token
        password = validated_data.pop('password')
        user = User(**validated_data)
        user.set_password(password)
        user.is_active = True
        user.is_email_verified = False
        user.email_verification_token = generate_token()
        user.save()

        refresh = RefreshToken.for_user(user)
        self._tokens = {
            'access_token': str(refresh.access_token),
            'refresh_token': str(refresh),
        }
        return user


class LoginSerializer(serializers.Serializer):
    """Login with email + password."""
    email = serializers.EmailField()
    password = serializers.CharField()

    def validate(self, attrs):
        email = attrs['email'].lower().strip()
        password = attrs['password']

        user = User.objects.filter(email=email).first()

        if user is None or not user.check_password(password):
            raise serializers.ValidationError('Invalid email or password.')

        if not user.is_active:
            raise serializers.ValidationError('This account has been deactivated.')

        refresh = RefreshToken.for_user(user)

        return {
            'user': UserSerializer(user).data,
            'access_token': str(refresh.access_token),
            'refresh_token': str(refresh),
        }


class ForgotPasswordSerializer(serializers.Serializer):
    email = serializers.EmailField()

    def validate_email(self, value):
        self._user = User.objects.filter(email=value.lower()).first()
        # Don't reveal if email exists — always return success
        return value.lower()


class ResetPasswordSerializer(serializers.Serializer):
    token = serializers.CharField()
    new_password = serializers.CharField(min_length=8)

    def validate_token(self, value):
        from django.utils import timezone
        user = User.objects.filter(
            password_reset_token=value,
            password_reset_expires__gt=timezone.now()
        ).first()
        if not user:
            raise serializers.ValidationError('Invalid or expired reset token.')
        self._user = user
        return value


class VerifyEmailSerializer(serializers.Serializer):
    token = serializers.CharField()

    def validate_token(self, value):
        user = User.objects.filter(email_verification_token=value).first()
        if not user:
            raise serializers.ValidationError('Invalid verification token.')
        self._user = user
        return value
