import { apiClient } from './api';

export interface MessageUser {
  id: number;
  username: string;
  first_name: string;
  last_name: string;
  profile_image: string | null;
}

export interface MessageReaction {
  id: number;
  user: number;
  emoji: string;
  created_at: string;
}

export interface MessageResponse {
  id: number;
  conversation: number;
  sender: MessageUser;
  type: string;
  content: string;
  media: string | null;
  is_read: boolean;
  created_at: string;
  reactions: MessageReaction[];
}

export interface ConversationResponse {
  id: number;
  participants: MessageUser[];
  last_message: MessageResponse | null;
  created_at: string;
  updated_at: string;
}

export async function getConversations(): Promise<ConversationResponse[]> {
  return apiClient<ConversationResponse[]>('/messaging/conversations/');
}

export async function createConversation(participantId: number): Promise<ConversationResponse> {
  return apiClient<ConversationResponse>('/messaging/conversations/', {
    method: 'POST',
    body: JSON.stringify({ participant_id: participantId }),
  });
}

export async function getMessages(conversationId: number): Promise<MessageResponse[]> {
  return apiClient<MessageResponse[]>(`/messaging/conversations/${conversationId}/messages/`);
}

export async function sendMessage(
  conversationId: number,
  content: string,
  type: 'text' | 'image' | 'video' | 'voice' = 'text'
): Promise<MessageResponse> {
  return apiClient<MessageResponse>(`/messaging/conversations/${conversationId}/messages/`, {
    method: 'POST',
    body: JSON.stringify({ content, type }),
  });
}

export async function sendMediaMessage(
  conversationId: number,
  media: File,
  type: 'image' | 'video' | 'voice',
  content = ''
): Promise<MessageResponse> {
  const formData = new FormData();
  formData.append('media', media);
  formData.append('type', type);
  if (content) formData.append('content', content);

  return apiClient<MessageResponse>(`/messaging/conversations/${conversationId}/messages/`, {
    method: 'POST',
    body: formData,
  });
}

export async function markConversationRead(conversationId: number): Promise<{ marked_read: number }> {
  return apiClient<{ marked_read: number }>(`/messaging/conversations/${conversationId}/read/`, {
    method: 'POST',
  });
}

export async function reactToMessage(messageId: number, emoji: string): Promise<MessageReaction> {
  return apiClient<MessageReaction>(`/messaging/messages/${messageId}/react/`, {
    method: 'POST',
    body: JSON.stringify({ emoji }),
  });
}
