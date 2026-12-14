from rest_framework import serializers
from django.contrib.auth import get_user_model
from django.db.models import Q

from .models import SmashAction, Match
from friends.models import Friendship

User = get_user_model()


class DiscoverUserSerializer(serializers.ModelSerializer):
    """User serializer for discover profiles with mutual friends count and interests."""
    mutual_friends_count = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            'id', 'username', 'first_name', 'last_name', 'profile_image',
            'bio', 'gender', 'date_of_birth', 'location', 'education',
            'workplace', 'interests', 'mutual_friends_count',
        ]
        read_only_fields = fields

    def get_mutual_friends_count(self, obj):
        request = self.context.get('request')
        if not request:
            return 0

        current_user = request.user

        # Get current user's friend IDs
        my_friendships = Friendship.objects.filter(
            Q(user1=current_user) | Q(user2=current_user)
        )
        my_friend_ids = set()
        for f in my_friendships:
            my_friend_ids.add(f.user1_id if f.user2_id == current_user.id else f.user2_id)

        # Get target user's friend IDs
        their_friendships = Friendship.objects.filter(
            Q(user1=obj) | Q(user2=obj)
        )
        their_friend_ids = set()
        for f in their_friendships:
            their_friend_ids.add(f.user1_id if f.user2_id == obj.id else f.user2_id)

        # Intersection = mutual friends
        return len(my_friend_ids & their_friend_ids)


class SmashActionSerializer(serializers.Serializer):
    to_user = serializers.IntegerField()

    def validate_to_user(self, value):
        user = self.context['request'].user
        if value == user.id:
            raise serializers.ValidationError("You cannot smash/pass yourself.")
        if not User.objects.filter(id=value, is_active=True).exists():
            raise serializers.ValidationError("User not found.")
        if SmashAction.objects.filter(from_user=user, to_user_id=value).exists():
            raise serializers.ValidationError("You have already actioned this user.")
        return value


class MatchSerializer(serializers.ModelSerializer):
    matched_user = serializers.SerializerMethodField()

    class Meta:
        model = Match
        fields = ['id', 'matched_user', 'created_at']
        read_only_fields = fields

    def get_matched_user(self, obj):
        request = self.context['request']
        user = obj.user2 if obj.user1_id == request.user.id else obj.user1
        return DiscoverUserSerializer(user, context=self.context).data
