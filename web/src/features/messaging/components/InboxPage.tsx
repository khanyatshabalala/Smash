import { useState, useEffect } from 'react';
import { ConversationList } from './ConversationList';
import { ChatView } from './ChatView';
import { useAuth } from '@/features/auth/context/AuthContext';
import * as messagingService from '@/services/messaging.service';
import type { Conversation, Message } from '@/types';

export function InboxPage() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [messagesLoading, setMessagesLoading] = useState(false);

  useEffect(() => {
    messagingService.getConversations()
      .then((data) => {
        const mapped: Conversation[] = data.map((c) => ({
          id: c.id,
          participants: c.participants.map((p) => ({
            id: p.id,
            username: p.username || '',
            first_name: p.first_name,
            last_name: p.last_name,
            profile_image: p.profile_image || null,
          })),
          last_message: c.last_message
            ? {
                id: c.last_message.id,
                conversation: c.id,
                sender: c.last_message.sender,
                type: c.last_message.type as Message['type'],
                content: c.last_message.content,
                media: c.last_message.media || null,
                is_read: c.last_message.is_read ?? true,
                created_at: c.last_message.created_at,
                reactions: c.last_message.reactions || [],
              }
            : null,
          created_at: c.created_at,
          updated_at: c.updated_at || c.created_at,
          unreadCount: 0,
        }));
        setConversations(mapped);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selectedConversation) {
      setMessages([]);
      return;
    }

    setMessagesLoading(true);
    messagingService.getMessages(Number(selectedConversation.id))
      .then((data) => {
        const mapped: Message[] = data.map((m) => ({
          id: m.id,
          conversation: m.conversation,
          sender: m.sender,
          type: m.type as Message['type'],
          content: m.content,
          media: m.media || null,
          is_read: m.is_read ?? true,
          created_at: m.created_at,
          reactions: m.reactions || [],
        }));
        setMessages(mapped);
      })
      .catch(console.error)
      .finally(() => setMessagesLoading(false));
  }, [selectedConversation]);

  const handleSendMessage = (content: string) => {
    if (!selectedConversation || !user) return;

    messagingService.sendMessage(Number(selectedConversation.id), content)
      .then((msg) => {
        const newMessage: Message = {
          id: msg.id,
          conversation: msg.conversation,
          sender: msg.sender,
          type: msg.type as Message['type'],
          content: msg.content,
          media: msg.media || null,
          is_read: false,
          created_at: msg.created_at,
          reactions: [],
        };
        setMessages((prev) => [...prev, newMessage]);
      })
      .catch(console.error);
  };

  if (loading) {
    return <div className="p-8 text-center text-muted-foreground">Loading...</div>;
  }

  return (
    <div className="h-[calc(100vh-4rem)]">
      <div className="max-w-6xl mx-auto h-full">
        <div className="flex h-full">
          {/* Conversations list */}
          <div
            className={`${
              selectedConversation ? 'hidden md:flex' : 'flex'
            } w-full md:w-96 border-r flex-col`}
          >
            <div className="p-4 border-b">
              <h2>Messages</h2>
              <p className="text-sm text-muted-foreground mt-1">
                Only friends and matches can message you
              </p>
            </div>

            <div className="flex-1 overflow-y-auto">
              <ConversationList
                conversations={conversations}
                selectedId={selectedConversation?.id ?? null}
                onSelect={setSelectedConversation}
              />
            </div>
          </div>

          {/* Chat view */}
          <div
            className={`${
              selectedConversation ? 'flex' : 'hidden md:flex'
            } flex-1 flex-col`}
          >
            {selectedConversation ? (
              messagesLoading ? (
                <div className="flex-1 flex items-center justify-center">
                  <p className="text-muted-foreground">Loading messages...</p>
                </div>
              ) : (
                <ChatView
                  conversation={selectedConversation}
                  messages={messages}
                  onBack={() => setSelectedConversation(null)}
                  onSendMessage={handleSendMessage}
                />
              )
            ) : (
              <div className="flex-1 flex items-center justify-center">
                <div className="max-w-sm text-center space-y-4">
                  <div className="text-6xl">💬</div>
                  <h3>Select a conversation</h3>
                  <p className="text-muted-foreground">
                    Choose a conversation from the list to start messaging.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
