import { ConversationItem } from './ConversationItem';
import type { Conversation } from '@/types';

interface ConversationListProps {
  conversations: Conversation[];
  selectedId: string | null;
  onSelect: (conversation: Conversation) => void;
}

export function ConversationList({ conversations, selectedId, onSelect }: ConversationListProps) {
  if (conversations.length === 0) {
    return (
      <div className="p-12 text-center">
        <div className="max-w-xs mx-auto space-y-4">
          <div className="text-4xl">💬</div>
          <h3>No messages yet</h3>
          <p className="text-sm text-muted-foreground">
            Start a conversation with your friends or matches!
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="divide-y">
      {conversations.map((conversation) => (
        <ConversationItem
          key={conversation.id}
          conversation={conversation}
          isSelected={selectedId === conversation.id}
          onSelect={() => onSelect(conversation)}
        />
      ))}
    </div>
  );
}
