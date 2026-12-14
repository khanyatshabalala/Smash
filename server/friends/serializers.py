from rest_framework import serializers
from django.contrib.auth import get_user_model

from .models import FriendRequest, Friendship

User = get_user_model()


class FriendUserSerializer(serializers.ModelSerializer):
    """Minimal user serializer for friend-related responses."""
    class Meta:
        model = User
        fields = ['id', 'username', 'first_name', 'last_name', 'profile_image', 'bio']
        read_only_fields = fields


class FriendRequestSerializer(serializers.ModelSerializer):
    from_user = FriendUserSerializer(read_only=True)
    to_user = FriendUserSerializer(read_only=True)

    class Meta:
        model = FriendRequest
        fields = ['id', 'from_user', 'to_user', 'status', 'created_at', 'updated_at']
        read_only_fields = ['id', 'from_user', 'status', 'created_at', 'updated_at']


class FriendRequestCreateSerializer(serializers.Serializer):
    to_user = serializers.IntegerField()

    def validate_to_user(self, value):
        user = self.context['request'].user
        if value == user.id:
            raise serializers.ValidationError("You cannot send a friend request to yourself.")

        if not User.objects.filter(id=value, is_active=True).exists():
            raise serializers.ValidationError("User not found.")

        # Check if request already exists (in either direction)
        if FriendRequest.objects.filter(
            from_user=user, to_user_id=value, status='pending'
        ).exists():
            raise serializers.ValidationError("Friend request already sent.")

        if FriendRequest.objects.filter(
            from_user_id=value, to_user=user, status='pending'
        ).exists():
            raise serializers.ValidationError("This user has already sent you a request.")

        # Check if already friends
        from django.db.models import Q
        if Friendship.objects.filter(
            Q(user1=user, user2_id=value) | Q(user1_id=value, user2=user)
        ).exists():
            raise serializers.ValidationError("You are already friends.")

        return value


class FriendshipSerializer(serializers.ModelSerializer):
    friend = serializers.SerializerMethodField()

    class Meta:
        model = Friendship
        fields = ['id', 'friend', 'created_at']
        read_only_fields = fields

    def get_friend(self, obj):
        request = self.context['request']
        friend = obj.user2 if obj.user1_id == request.user.id else obj.user1
        return FriendUserSerializer(friend).data
