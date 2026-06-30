import { ChatHeader } from './ChatHeader';
import { MessageBubble } from './MessageBubble';
import { MessageInput } from './MessageInput';
import { currentUser } from '@/lib/mockData';
import { toast } from 'sonner';
import type { Conversation, Message } from '@/types';

interface ChatViewProps {
  conversation: Conversation;
  messages: Message[];
  onBack: () => void;
  onSendMessage: (content: string) => void;
}

export function ChatView({ conversation, messages, onBack, onSendMessage }: ChatViewProps) {
  const otherUser = conversation.participants.find((p) => p.id !== currentUser.id);

  if (!otherUser) return null;

  const handleSend = (content: string) => {
    onSendMessage(content);
    toast.success('Message sent');
  };

  return (
    <div className="flex flex-1 flex-col h-full">
      <ChatHeader user={otherUser} onBack={onBack} />

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <MessageBubble key={message.id} message={message} />
        ))}
      </div>

      <MessageInput onSend={handleSend} />
    </div>
  );
}
