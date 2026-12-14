from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from django.db.models import Q
from django.shortcuts import get_object_or_404
from django.contrib.auth import get_user_model

from .models import FriendRequest, Friendship
from .serializers import (
    FriendRequestSerializer,
    FriendRequestCreateSerializer,
    FriendshipSerializer,
    FriendUserSerializer,
)
from notifications.utils import create_notification

User = get_user_model()


class FriendListView(generics.ListAPIView):
    """GET all friends of the current user."""
    serializer_class = FriendshipSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        return Friendship.objects.filter(
            Q(user1=user) | Q(user2=user)
        ).select_related('user1', 'user2')


class FriendRequestListCreateView(APIView):
    """List pending requests and send new ones."""
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        """List pending friend requests (received)."""
        requests_qs = FriendRequest.objects.filter(
            to_user=request.user, status='pending'
        ).select_related('from_user', 'to_user')
        serializer = FriendRequestSerializer(requests_qs, many=True)
        return Response(serializer.data)

    def post(self, request):
        """Send a friend request."""
        serializer = FriendRequestCreateSerializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)

        to_user_id = serializer.validated_data['to_user']
        to_user = User.objects.get(id=to_user_id)

        friend_request = FriendRequest.objects.create(
            from_user=request.user,
            to_user=to_user,
        )

        # Create notification
        create_notification(
            recipient=to_user,
            actor=request.user,
            notification_type='friend-request',
            message=f'{request.user.first_name} sent you a friend request.',
        )

        return Response(
            FriendRequestSerializer(friend_request).data,
            status=status.HTTP_201_CREATED
        )


class AcceptFriendRequestView(APIView):
    """Accept a pending friend request."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        friend_request = get_object_or_404(
            FriendRequest, id=pk, to_user=request.user, status='pending'
        )
        friend_request.status = 'accepted'
        friend_request.save()

        # Create Friendship with user1_id < user2_id
        user1_id = min(friend_request.from_user_id, friend_request.to_user_id)
        user2_id = max(friend_request.from_user_id, friend_request.to_user_id)
        Friendship.objects.get_or_create(user1_id=user1_id, user2_id=user2_id)

        # Notify the sender that request was accepted
        create_notification(
            recipient=friend_request.from_user,
            actor=request.user,
            notification_type='friend-accepted',
            message=f'{request.user.first_name} accepted your friend request.',
        )

        return Response({'detail': 'Friend request accepted.'})


class DeclineFriendRequestView(APIView):
    """Decline a pending friend request."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        friend_request = get_object_or_404(
            FriendRequest, id=pk, to_user=request.user, status='pending'
        )
        friend_request.status = 'declined'
        friend_request.save()
        return Response({'detail': 'Friend request declined.'})


class CancelFriendRequestView(APIView):
    """Cancel a friend request you sent."""
    permission_classes = [permissions.IsAuthenticated]

    def delete(self, request, pk):
        friend_request = get_object_or_404(
            FriendRequest, id=pk, from_user=request.user, status='pending'
        )
        friend_request.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class RemoveFriendView(APIView):
    """Remove a friend (unfriend)."""
    permission_classes = [permissions.IsAuthenticated]

    def delete(self, request, pk):
        """pk here is the user ID of the friend to remove."""
        user = request.user
        user1_id = min(user.id, pk)
        user2_id = max(user.id, pk)

        friendship = get_object_or_404(Friendship, user1_id=user1_id, user2_id=user2_id)
        friendship.delete()

        # Also clean up accepted friend requests in either direction
        FriendRequest.objects.filter(
            Q(from_user=user, to_user_id=pk) | Q(from_user_id=pk, to_user=user)
        ).delete()

        return Response(status=status.HTTP_204_NO_CONTENT)


class SuggestionsView(generics.ListAPIView):
    """GET users who are not friends and not requested."""
    serializer_class = FriendUserSerializer
    permission_classes = [permissions.IsAuthenticated]
    pagination_class = None  # Return plain array

    def get_queryset(self):
        user = self.request.user

        # Get friend IDs
        friendships = Friendship.objects.filter(Q(user1=user) | Q(user2=user))
        friend_ids = set()
        for f in friendships:
            friend_ids.add(f.user1_id if f.user2_id == user.id else f.user2_id)

        # Get IDs of users with pending requests (in either direction)
        pending_sent = FriendRequest.objects.filter(
            from_user=user, status='pending'
        ).values_list('to_user_id', flat=True)
        pending_received = FriendRequest.objects.filter(
            to_user=user, status='pending'
        ).values_list('from_user_id', flat=True)

        exclude_ids = friend_ids | set(pending_sent) | set(pending_received) | {user.id}

        return User.objects.exclude(id__in=exclude_ids).filter(is_active=True)[:20]
