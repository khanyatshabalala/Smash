import { UserAvatar } from '@/components/common/UserAvatar';
import { ImageWithFallback } from '@/components/common/ImageWithFallback';
import { formatTimestamp } from '@/lib/utils';
import { useAuth } from '@/features/auth/context/AuthContext';
import type { Message } from '@/types';

interface MessageBubbleProps {
  message: Message;
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const { user } = useAuth();
  const isOwn = message.sender.id === user?.id;

  return (
    <div className={`flex gap-2 ${isOwn ? 'flex-row-reverse' : 'flex-row'}`}>
      {!isOwn && <UserAvatar user={message.sender} size="sm" />}

      <div className={`max-w-[70%] ${isOwn ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
        {message.type === 'text' ? (
          <div
            className={`rounded-2xl px-4 py-2 ${
              isOwn
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted'
            }`}
          >
            <p className="text-sm">{message.content}</p>
          </div>
        ) : message.type === 'image' ? (
          <div className="rounded-lg overflow-hidden">
            <ImageWithFallback
              src={message.media!}
              alt="Message image"
              className="max-w-full"
            />
          </div>
        ) : null}

        {message.reactions.length > 0 && (
          <div className="flex gap-1">
            {message.reactions.map((reaction, i) => (
              <span key={i} className="text-sm">
                {reaction.emoji}
              </span>
            ))}
          </div>
        )}

        <span className="text-xs text-muted-foreground px-2">
          {formatTimestamp(message.created_at)}
        </span>
      </div>
    </div>
  );
}
