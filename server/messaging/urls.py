from django.urls import path
from .views import ConversationListCreateView, MessageListCreateView, MarkMessagesReadView, MessageReactView

urlpatterns = [
    path('conversations/', ConversationListCreateView.as_view(), name='conversation-list-create'),
    path('conversations/<int:conversation_id>/messages/', MessageListCreateView.as_view(), name='message-list-create'),
    path('conversations/<int:conversation_id>/read/', MarkMessagesReadView.as_view(), name='messages-mark-read'),
    path('messages/<int:message_id>/react/', MessageReactView.as_view(), name='message-react'),
]
