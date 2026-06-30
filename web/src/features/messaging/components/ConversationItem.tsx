import { UserAvatar } from '@/components/common/UserAvatar';
import { Badge } from '@/components/ui/badge';
import { formatTimestamp } from '@/lib/utils';
import { currentUser } from '@/lib/mockData';
import type { Conversation } from '@/types';

interface ConversationItemProps {
  conversation: Conversation;
  isSelected: boolean;
  onSelect: () => void;
}

export function ConversationItem({ conversation, isSelected, onSelect }: ConversationItemProps) {
  const otherUser = conversation.participants.find((p) => p.id !== currentUser.id);
  if (!otherUser) return null;

  return (
    <button
      onClick={onSelect}
      className={`w-full p-4 hover:bg-muted/50 transition-colors text-left ${
        isSelected ? 'bg-muted' : ''
      }`}
    >
      <div className="flex gap-3">
        <div className="relative">
          <UserAvatar user={otherUser} size="lg" />
          {conversation.unreadCount > 0 && (
            <Badge
              variant="destructive"
              className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
            >
              {conversation.unreadCount}
            </Badge>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <h4 className="truncate">
              {otherUser.name} {otherUser.surname}
            </h4>
            <span className="text-xs text-muted-foreground">
              {formatTimestamp(conversation.lastMessage.timestamp)}
            </span>
          </div>
          <p className="text-sm text-muted-foreground truncate mt-1">
            {conversation.lastMessage.content || 'Media message'}
          </p>
        </div>
      </div>
    </button>
  );
}
