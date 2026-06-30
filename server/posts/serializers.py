from rest_framework import serializers
from django.contrib.auth import get_user_model

from .models import Post, Comment, Like, Share, CommentReaction

User = get_user_model()


class PostUserSerializer(serializers.ModelSerializer):
    """Minimal user serializer for embedding in posts/comments."""
    class Meta:
        model = User
        fields = ['id', 'username', 'first_name', 'last_name', 'profile_image']
        read_only_fields = fields


class CommentReactionSerializer(serializers.ModelSerializer):
    class Meta:
        model = CommentReaction
        fields = ['id', 'user', 'emoji', 'created_at']
        read_only_fields = ['id', 'user', 'created_at']


class CommentSerializer(serializers.ModelSerializer):
    user = PostUserSerializer(read_only=True)
    replies = serializers.SerializerMethodField()
    likes_count = serializers.SerializerMethodField()
    user_has_liked = serializers.SerializerMethodField()
    reactions = CommentReactionSerializer(many=True, read_only=True)

    class Meta:
        model = Comment
        fields = [
            'id', 'post', 'user', 'parent', 'type', 'content',
            'media', 'created_at', 'replies', 'likes_count',
            'user_has_liked', 'reactions',
        ]
        read_only_fields = ['id', 'user', 'created_at']

    def get_replies(self, obj):
        if obj.parent is None:
            replies = obj.replies.select_related('user').prefetch_related('reactions').all()
            return CommentSerializer(replies, many=True, context=self.context).data
        return []

    def get_likes_count(self, obj):
        return obj.likes.count()

    def get_user_has_liked(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return obj.likes.filter(user=request.user).exists()
        return False


class PostSerializer(serializers.ModelSerializer):
    user = PostUserSerializer(read_only=True)
    comments_count = serializers.SerializerMethodField()
    likes_count = serializers.SerializerMethodField()
    shares_count = serializers.SerializerMethodField()
    user_has_liked = serializers.SerializerMethodField()

    class Meta:
        model = Post
        fields = [
            'id', 'user', 'type', 'content', 'media', 'caption',
            'privacy', 'is_pinned', 'live_title', 'live_description',
            'allow_live_comments', 'created_at', 'updated_at',
            'comments_count', 'likes_count', 'shares_count', 'user_has_liked',
        ]
        read_only_fields = ['id', 'user', 'created_at', 'updated_at']

    def get_comments_count(self, obj):
        return obj.comments.count()

    def get_likes_count(self, obj):
        return obj.likes.count()

    def get_shares_count(self, obj):
        return obj.shares.count()

    def get_user_has_liked(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return obj.likes.filter(user=request.user).exists()
        return False


class LikeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Like
        fields = ['id', 'user', 'post', 'comment', 'created_at']
        read_only_fields = ['id', 'user', 'created_at']


class ShareSerializer(serializers.ModelSerializer):
    class Meta:
        model = Share
        fields = ['id', 'user', 'post', 'created_at']
        read_only_fields = ['id', 'user', 'created_at']
