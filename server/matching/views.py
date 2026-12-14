from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from django.db.models import Q
from django.contrib.auth import get_user_model

from .models import SmashAction, Match
from .serializers import DiscoverUserSerializer, SmashActionSerializer, MatchSerializer
from friends.models import Friendship
from notifications.utils import create_notification

User = get_user_model()


class DiscoverView(generics.ListAPIView):
    """GET profiles not yet actioned and not friends. Supports filters."""
    serializer_class = DiscoverUserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user

        # Users already actioned
        actioned_ids = SmashAction.objects.filter(
            from_user=user
        ).values_list('to_user_id', flat=True)

        # Friend IDs
        friendships = Friendship.objects.filter(Q(user1=user) | Q(user2=user))
        friend_ids = set()
        for f in friendships:
            friend_ids.add(f.user1_id if f.user2_id == user.id else f.user2_id)

        exclude_ids = set(actioned_ids) | friend_ids | {user.id}
        qs = User.objects.exclude(id__in=exclude_ids).filter(is_active=True)

        # Filter: interests (comma-separated list)
        interests = self.request.query_params.get('interests')
        if interests:
            interest_list = [i.strip() for i in interests.split(',')]
            for interest in interest_list:
                qs = qs.filter(interests__icontains=interest)

        # Filter: new (recently joined, within last 7 days)
        new_only = self.request.query_params.get('new')
        if new_only == 'true':
            from django.utils import timezone
            from datetime import timedelta
            week_ago = timezone.now() - timedelta(days=7)
            qs = qs.filter(created_at__gte=week_ago)

        return qs


class SmashView(APIView):
    """POST {to_user: id} → create SmashAction, check mutual, create Match if mutual."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = SmashActionSerializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)

        to_user_id = serializer.validated_data['to_user']
        to_user = User.objects.get(id=to_user_id)

        # Create the smash action
        SmashAction.objects.create(
            from_user=request.user,
            to_user=to_user,
            action='smash',
        )

        # Check if mutual
        mutual = SmashAction.objects.filter(
            from_user=to_user,
            to_user=request.user,
            action='smash',
        ).exists()

        matched = False
        if mutual:
            # Create match with user1_id < user2_id
            user1_id = min(request.user.id, to_user.id)
            user2_id = max(request.user.id, to_user.id)
            Match.objects.get_or_create(user1_id=user1_id, user2_id=user2_id)
            matched = True

            # Notify BOTH users
            create_notification(
                recipient=request.user,
                actor=to_user,
                notification_type='match',
                message=f"You matched with {to_user.first_name}!",
            )
            create_notification(
                recipient=to_user,
                actor=request.user,
                notification_type='match',
                message=f"You matched with {request.user.first_name}!",
            )

        return Response({'matched': matched}, status=status.HTTP_201_CREATED)


class PassView(APIView):
    """POST {to_user: id} → create SmashAction with action='pass'."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = SmashActionSerializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)

        to_user_id = serializer.validated_data['to_user']
        to_user = User.objects.get(id=to_user_id)

        SmashAction.objects.create(
            from_user=request.user,
            to_user=to_user,
            action='pass',
        )

        return Response({'matched': False}, status=status.HTTP_201_CREATED)


class MatchListView(generics.ListAPIView):
    """GET all matches for the current user."""
    serializer_class = MatchSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        return Match.objects.filter(
            Q(user1=user) | Q(user2=user)
        ).select_related('user1', 'user2')
