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
            'interests', 'created_at',
        ]
        read_only_fields = ['id', 'created_at']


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
        # Auto-generate username from cell_number if not provided
        if not attrs.get('username'):
            attrs['username'] = attrs['cell_number'].replace('+', '').replace(' ', '').replace('-', '')
        return attrs

    def create(self, validated_data):
        password = validated_data.pop('password')
        user = User(**validated_data)
        user.set_password(password)
        user.save()

        # Generate tokens for immediate login after registration
        refresh = RefreshToken.for_user(user)
        self._tokens = {
            'access_token': str(refresh.access_token),
            'refresh_token': str(refresh),
        }
        return user


class CustomTokenObtainPairSerializer(serializers.Serializer):
    emailOrCell = serializers.CharField()
    password = serializers.CharField()

    def validate(self, attrs):
        identifier = attrs['emailOrCell']
        password = attrs['password']

        # Determine if identifier is email or phone number
        if '@' in identifier:
            user = User.objects.filter(email=identifier).first()
        else:
            user = User.objects.filter(cell_number=identifier).first()

        if user is None or not user.check_password(password):
            raise serializers.ValidationError('Invalid credentials.')

        if not user.is_active:
            raise serializers.ValidationError('User account is disabled.')

        refresh = RefreshToken.for_user(user)

        return {
            'user': UserSerializer(user).data,
            'access_token': str(refresh.access_token),
            'refresh_token': str(refresh),
        }
