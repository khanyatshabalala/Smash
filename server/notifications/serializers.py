from rest_framework import serializers
from django.contrib.auth import get_user_model

from .models import Notification

User = get_user_model()


class NotificationActorSerializer(serializers.ModelSerializer):
    """Minimal user info for notification actor."""
    class Meta:
        model = User
        fields = ['id', 'username', 'first_name', 'last_name', 'profile_image']
        read_only_fields = fields


class NotificationSerializer(serializers.ModelSerializer):
    actor = NotificationActorSerializer(read_only=True)

    class Meta:
        model = Notification
        fields = [
            'id', 'actor', 'type', 'message', 'is_read',
            'post_id', 'comment_id', 'created_at',
        ]
        read_only_fields = fields
