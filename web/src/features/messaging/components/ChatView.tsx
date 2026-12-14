import { ChatHeader } from './ChatHeader';
import { MessageBubble } from './MessageBubble';
import { MessageInput } from './MessageInput';
import { useAuth } from '@/features/auth/context/AuthContext';
import type { Conversation, Message } from '@/types';

interface ChatViewProps {
  conversation: Conversation;
  messages: Message[];
  onBack: () => void;
  onSendMessage: (content: string) => void;
}

export function ChatView({ conversation, messages, onBack, onSendMessage }: ChatViewProps) {
  const { user } = useAuth();
  const otherUser = conversation.participants.find((p) => p.id !== user?.id);

  if (!otherUser) return null;

  // Check if other participant is deactivated
  const isOtherActive = (otherUser as { is_active?: boolean }).is_active !== false;

  return (
    <div className="flex flex-1 flex-col h-full">
      <ChatHeader user={otherUser} onBack={onBack} />

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <MessageBubble key={message.id} message={message} />
        ))}
      </div>

      {isOtherActive ? (
        <MessageInput onSend={onSendMessage} />
      ) : (
        <div className="p-4 border-t bg-muted/50 text-center">
          <p className="text-sm text-muted-foreground">
            This account is no longer active. You can view the conversation history but cannot send new messages.
          </p>
        </div>
      )}
    </div>
  );
}
