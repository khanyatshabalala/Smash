from rest_framework import viewsets, generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from django.db.models import Q
from django.shortcuts import get_object_or_404

from .models import Post, Comment, Like, Share, CommentReaction
from .serializers import PostSerializer, CommentSerializer, LikeSerializer, ShareSerializer, CommentReactionSerializer
from friends.models import Friendship
from notifications.utils import create_notification


class PostViewSet(viewsets.ModelViewSet):
    """CRUD for posts with privacy filtering."""
    serializer_class = PostSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        friend_ids = self._get_friend_ids(user)

        # Base queryset with privacy enforcement
        qs = Post.objects.filter(
            Q(privacy='public') |
            Q(privacy='friends', user_id__in=friend_ids) |
            Q(privacy='friends', user=user) |
            Q(privacy='private', user=user)
        ).select_related('user').distinct()

        # Filter by user ID (for profile pages)
        user_id = self.request.query_params.get('user')
        if user_id:
            qs = qs.filter(user_id=user_id)

        # Filter by post type (for media tab)
        post_type = self.request.query_params.get('type')
        if post_type:
            qs = qs.filter(type__icontains=post_type)

        # Filter pinned posts only
        pinned = self.request.query_params.get('pinned')
        if pinned == 'true':
            qs = qs.filter(is_pinned=True)

        return qs

    def _get_friend_ids(self, user):
        friendships = Friendship.objects.filter(
            Q(user1=user) | Q(user2=user)
        )
        friend_ids = set()
        for f in friendships:
            friend_ids.add(f.user1_id if f.user2_id == user.id else f.user2_id)
        return friend_ids

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    def perform_update(self, serializer):
        # Only owner can update
        if serializer.instance.user != self.request.user:
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied("You can only edit your own posts.")
        serializer.save()

    def perform_destroy(self, instance):
        if instance.user != self.request.user:
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied("You can only delete your own posts.")
        instance.delete()


class LikeView(APIView):
    """POST to like a post, DELETE to unlike."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, post_id):
        post = get_object_or_404(Post, id=post_id)
        like, created = Like.objects.get_or_create(user=request.user, post=post)
        if not created:
            return Response({'detail': 'Already liked.'}, status=status.HTTP_400_BAD_REQUEST)

        # Create notification
        create_notification(
            recipient=post.user,
            actor=request.user,
            notification_type='like',
            post_id=post.id,
            message=f'{request.user.first_name} liked your post.',
        )
        return Response({'detail': 'Liked.'}, status=status.HTTP_201_CREATED)

    def delete(self, request, post_id):
        post = get_object_or_404(Post, id=post_id)
        deleted, _ = Like.objects.filter(user=request.user, post=post).delete()
        if not deleted:
            return Response({'detail': 'Not liked.'}, status=status.HTTP_400_BAD_REQUEST)
        return Response({'detail': 'Unliked.'}, status=status.HTTP_204_NO_CONTENT)


class CommentViewSet(viewsets.ModelViewSet):
    """List and create comments for a post (threaded). Supports text, image, video, voice."""
    serializer_class = CommentSerializer
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    http_method_names = ['get', 'post']

    def get_queryset(self):
        post_id = self.kwargs['post_id']
        # Only return top-level comments; replies are nested via serializer
        return Comment.objects.filter(
            post_id=post_id, parent__isnull=True
        ).select_related('user').prefetch_related('replies__user')

    def perform_create(self, serializer):
        post_id = self.kwargs['post_id']
        post = get_object_or_404(Post, id=post_id)
        comment = serializer.save(user=self.request.user, post=post)

        # Create notification
        create_notification(
            recipient=post.user,
            actor=self.request.user,
            notification_type='comment',
            post_id=post.id,
            comment_id=comment.id,
            message=f'{self.request.user.first_name} commented on your post.',
        )


class ShareView(APIView):
    """POST to share a post."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, post_id):
        post = get_object_or_404(Post, id=post_id)
        share, created = Share.objects.get_or_create(user=request.user, post=post)
        if not created:
            return Response({'detail': 'Already shared.'}, status=status.HTTP_400_BAD_REQUEST)

        # Create notification
        create_notification(
            recipient=post.user,
            actor=request.user,
            notification_type='share',
            post_id=post.id,
            message=f'{request.user.first_name} shared your post.',
        )
        return Response({'detail': 'Shared.'}, status=status.HTTP_201_CREATED)


class CommentLikeView(APIView):
    """POST to like a comment, DELETE to unlike."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, comment_id):
        comment = get_object_or_404(Comment, id=comment_id)
        like, created = Like.objects.get_or_create(user=request.user, comment=comment)
        if not created:
            return Response({'detail': 'Already liked.'}, status=status.HTTP_400_BAD_REQUEST)
        return Response({'detail': 'Liked.'}, status=status.HTTP_201_CREATED)

    def delete(self, request, comment_id):
        comment = get_object_or_404(Comment, id=comment_id)
        deleted, _ = Like.objects.filter(user=request.user, comment=comment).delete()
        if not deleted:
            return Response({'detail': 'Not liked.'}, status=status.HTTP_400_BAD_REQUEST)
        return Response(status=status.HTTP_204_NO_CONTENT)


class CommentReactView(APIView):
    """POST to add/update an emoji reaction on a comment."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, comment_id):
        comment = get_object_or_404(Comment, id=comment_id)
        emoji = request.data.get('emoji')
        if not emoji:
            return Response({'detail': 'Emoji is required.'}, status=status.HTTP_400_BAD_REQUEST)

        reaction, created = CommentReaction.objects.update_or_create(
            comment=comment,
            user=request.user,
            defaults={'emoji': emoji},
        )
        return Response(
            CommentReactionSerializer(reaction).data,
            status=status.HTTP_201_CREATED if created else status.HTTP_200_OK
        )

    def delete(self, request, comment_id):
        """Remove your reaction from a comment."""
        comment = get_object_or_404(Comment, id=comment_id)
        deleted, _ = CommentReaction.objects.filter(comment=comment, user=request.user).delete()
        if not deleted:
            return Response({'detail': 'No reaction to remove.'}, status=status.HTTP_400_BAD_REQUEST)
        return Response(status=status.HTTP_204_NO_CONTENT)


class ShareCommentAsPostView(APIView):
    """POST to share a comment as a new post on your feed."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, comment_id):
        comment = get_object_or_404(Comment, id=comment_id)
        caption = request.data.get('caption', '')

        # Create a new post referencing the comment content
        content = f"Shared a comment by {comment.user.first_name} {comment.user.last_name}:\n\n"
        if comment.content:
            content += f'"{comment.content}"'

        post = Post.objects.create(
            user=request.user,
            type='text',
            content=content,
            caption=caption,
            privacy=request.data.get('privacy', 'friends'),
        )

        # Notify the comment author
        create_notification(
            recipient=comment.user,
            actor=request.user,
            notification_type='share',
            post_id=post.id,
            comment_id=comment.id,
            message=f'{request.user.first_name} shared your comment as a post.',
        )

        return Response(PostSerializer(post, context={'request': request}).data, status=status.HTTP_201_CREATED)


class SuggestedUsersView(generics.ListAPIView):
    """GET suggested users to follow (not friends, not yet requested)."""
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        from django.contrib.auth import get_user_model
        User = get_user_model()
        from friends.models import FriendRequest

        user = request.user

        # Get friend IDs
        friendships = Friendship.objects.filter(Q(user1=user) | Q(user2=user))
        friend_ids = set()
        for f in friendships:
            friend_ids.add(f.user1_id if f.user2_id == user.id else f.user2_id)

        # Get users with pending requests
        pending_ids = set(
            FriendRequest.objects.filter(
                Q(from_user=user) | Q(to_user=user), status='pending'
            ).values_list('from_user_id', 'to_user_id').distinct()
        )
        flat_pending = set()
        for pair in pending_ids:
            flat_pending.update(pair)

        exclude_ids = friend_ids | flat_pending | {user.id}

        suggested = User.objects.exclude(id__in=exclude_ids).order_by('?')[:10]

        from .serializers import PostUserSerializer
        serializer = PostUserSerializer(suggested, many=True)
        return Response(serializer.data)
