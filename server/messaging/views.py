from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from django.shortcuts import get_object_or_404
from django.contrib.auth import get_user_model

from .models import Conversation, Message, MessageReaction
from .serializers import (
    ConversationSerializer,
    ConversationCreateSerializer,
    MessageSerializer,
    MessageReactionSerializer,
)

User = get_user_model()


class ConversationListCreateView(APIView):
    """GET conversations, POST to start a new one."""
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        conversations = Conversation.objects.filter(
            participants=request.user
        ).prefetch_related('participants', 'messages__sender').distinct()
        serializer = ConversationSerializer(conversations, many=True)
        return Response(serializer.data)

    def post(self, request):
        serializer = ConversationCreateSerializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)

        participant_id = serializer.validated_data['participant_id']
        participant = User.objects.get(id=participant_id)

        # Check if conversation already exists between these two users
        existing = Conversation.objects.filter(
            participants=request.user
        ).filter(
            participants=participant
        ).first()

        if existing:
            return Response(
                ConversationSerializer(existing).data,
                status=status.HTTP_200_OK
            )

        # Create new conversation
        conversation = Conversation.objects.create()
        conversation.participants.add(request.user, participant)

        return Response(
            ConversationSerializer(conversation).data,
            status=status.HTTP_201_CREATED
        )


class MessageListCreateView(APIView):
    """GET messages for a conversation, POST to send a message (text, image, video, voice)."""
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get(self, request, conversation_id):
        conversation = get_object_or_404(Conversation, id=conversation_id)

        if not conversation.participants.filter(id=request.user.id).exists():
            return Response(
                {'detail': 'Not a participant.'},
                status=status.HTTP_403_FORBIDDEN
            )

        messages = conversation.messages.select_related('sender').prefetch_related('reactions')
        serializer = MessageSerializer(messages, many=True)
        return Response(serializer.data)

    def post(self, request, conversation_id):
        conversation = get_object_or_404(Conversation, id=conversation_id)

        if not conversation.participants.filter(id=request.user.id).exists():
            return Response(
                {'detail': 'Not a participant.'},
                status=status.HTTP_403_FORBIDDEN
            )

        # Check if the other participant is still active
        other_participant = conversation.participants.exclude(id=request.user.id).first()
        if other_participant and not other_participant.is_active:
            return Response(
                {'detail': 'This account is no longer active.'},
                status=status.HTTP_403_FORBIDDEN
            )

        msg_type = request.data.get('type', 'text')
        content = request.data.get('content', '')
        media = request.FILES.get('media')

        message = Message.objects.create(
            conversation=conversation,
            sender=request.user,
            type=msg_type,
            content=content,
            media=media,
        )

        # Update conversation timestamp
        conversation.save()

        return Response(
            MessageSerializer(message).data,
            status=status.HTTP_201_CREATED
        )


class MarkMessagesReadView(APIView):
    """POST to mark all messages in a conversation as read for the current user."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, conversation_id):
        conversation = get_object_or_404(Conversation, id=conversation_id)

        if not conversation.participants.filter(id=request.user.id).exists():
            return Response(
                {'detail': 'Not a participant.'},
                status=status.HTTP_403_FORBIDDEN
            )

        # Mark all messages NOT sent by the user as read
        updated = Message.objects.filter(
            conversation=conversation,
            is_read=False,
        ).exclude(sender=request.user).update(is_read=True)

        return Response({'marked_read': updated})


class MessageReactView(APIView):
    """POST to add/update a reaction to a message."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, message_id):
        message = get_object_or_404(Message, id=message_id)

        if not message.conversation.participants.filter(id=request.user.id).exists():
            return Response(
                {'detail': 'Not a participant.'},
                status=status.HTTP_403_FORBIDDEN
            )

        emoji = request.data.get('emoji')
        if not emoji:
            return Response(
                {'detail': 'Emoji is required.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        reaction, created = MessageReaction.objects.update_or_create(
            message=message,
            user=request.user,
            defaults={'emoji': emoji},
        )

        return Response(
            MessageReactionSerializer(reaction).data,
            status=status.HTTP_201_CREATED if created else status.HTTP_200_OK
        )
