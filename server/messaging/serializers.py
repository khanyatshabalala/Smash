from rest_framework import serializers
from django.contrib.auth import get_user_model

from .models import Conversation, Message, MessageReaction

User = get_user_model()


class MessageUserSerializer(serializers.ModelSerializer):
    """Minimal user serializer for messaging."""
    class Meta:
        model = User
        fields = ['id', 'username', 'first_name', 'last_name', 'profile_image', 'is_active']
        read_only_fields = fields


class MessageReactionSerializer(serializers.ModelSerializer):
    class Meta:
        model = MessageReaction
        fields = ['id', 'user', 'emoji', 'created_at']
        read_only_fields = ['id', 'user', 'created_at']


class MessageSerializer(serializers.ModelSerializer):
    sender = MessageUserSerializer(read_only=True)
    reactions = MessageReactionSerializer(many=True, read_only=True)

    class Meta:
        model = Message
        fields = [
            'id', 'conversation', 'sender', 'type', 'content',
            'media', 'is_read', 'created_at', 'reactions',
        ]
        read_only_fields = ['id', 'sender', 'conversation', 'is_read', 'created_at']


class ConversationSerializer(serializers.ModelSerializer):
    participants = MessageUserSerializer(many=True, read_only=True)
    last_message = serializers.SerializerMethodField()

    class Meta:
        model = Conversation
        fields = ['id', 'participants', 'last_message', 'created_at', 'updated_at']
        read_only_fields = fields

    def get_last_message(self, obj):
        last_msg = obj.messages.order_by('-created_at').first()
        if last_msg:
            return MessageSerializer(last_msg).data
        return None


class ConversationCreateSerializer(serializers.Serializer):
    participant_id = serializers.IntegerField()

    def validate_participant_id(self, value):
        request = self.context['request']
        user = request.user

        if value == user.id:
            raise serializers.ValidationError("Cannot start a conversation with yourself.")

        if not User.objects.filter(id=value, is_active=True).exists():
            raise serializers.ValidationError("User not found.")

        # Validate: only allow conversations between friends or matches
        from friends.models import Friendship
        from matching.models import Match
        from django.db.models import Q

        is_friend = Friendship.objects.filter(
            Q(user1=user, user2_id=value) | Q(user1_id=value, user2=user)
        ).exists()

        is_match = Match.objects.filter(
            Q(user1=user, user2_id=value) | Q(user1_id=value, user2=user)
        ).exists()

        if not is_friend and not is_match:
            raise serializers.ValidationError(
                "You can only message friends or matches."
            )

        return value
