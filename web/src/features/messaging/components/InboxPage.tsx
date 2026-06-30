import { useState } from 'react';
import { ConversationList } from './ConversationList';
import { ChatView } from './ChatView';
import { mockConversations, mockMessages, currentUser } from '@/lib/mockData';
import type { Conversation, Message } from '@/types';

export function InboxPage() {
  const [conversations] = useState(mockConversations);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState(mockMessages);

  const handleSendMessage = (content: string) => {
    if (!selectedConversation) return;

    const newMessage: Message = {
      id: `msg-${Date.now()}`,
      conversationId: selectedConversation.id,
      senderId: currentUser.id,
      type: 'text',
      content,
      timestamp: new Date().toISOString(),
      reactions: []
    };

    setMessages([...messages, newMessage]);
  };

  const conversationMessages = selectedConversation
    ? messages.filter((m) => m.conversationId === selectedConversation.id)
    : [];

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
              <ChatView
                conversation={selectedConversation}
                messages={conversationMessages}
                onBack={() => setSelectedConversation(null)}
                onSendMessage={handleSendMessage}
              />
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
