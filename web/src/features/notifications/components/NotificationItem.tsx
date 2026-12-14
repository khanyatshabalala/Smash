import { Heart, MessageCircle, Share2, UserPlus, Zap, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { UserAvatar } from '@/components/common/UserAvatar';
import { formatTimestamp } from '@/lib/utils';
import { toast } from 'sonner';
import type { Notification, NotificationType } from '@/types';

interface NotificationItemProps {
  notification: Notification;
  onMarkAsRead: (id: number) => void;
}

function getNotificationIcon(type: NotificationType) {
  switch (type) {
    case 'like':
      return <Heart className="h-4 w-4 text-destructive" />;
    case 'comment':
      return <MessageCircle className="h-4 w-4 text-primary" />;
    case 'share':
      return <Share2 className="h-4 w-4 text-muted-foreground" />;
    case 'friend-request':
      return <UserPlus className="h-4 w-4 text-primary" />;
    case 'match':
      return <Zap className="h-4 w-4 text-yellow-500" />;
    case 'message':
      return <Mail className="h-4 w-4 text-primary" />;
    default:
      return null;
  }
}

export function NotificationItem({ notification, onMarkAsRead }: NotificationItemProps) {
  return (
    <div
      className={`p-4 transition-colors ${
        !notification.is_read ? 'bg-primary/5' : 'hover:bg-muted/50'
      }`}
      onClick={() => !notification.is_read && onMarkAsRead(notification.id)}
    >
      <div className="flex gap-3">
        <UserAvatar user={notification.actor} size="md" />

        <div className="flex-1 min-w-0">
          <div className="flex items-start gap-2">
            <div className="flex-1">
              <p className="text-sm">
                <span className="font-medium">
                  {notification.actor.first_name} {notification.actor.last_name}
                </span>{' '}
                <span className="text-muted-foreground">{notification.message}</span>
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {formatTimestamp(notification.created_at)}
              </p>
            </div>

            <div className="flex items-center gap-2">
              {getNotificationIcon(notification.type)}
              {!notification.is_read && (
                <div className="h-2 w-2 bg-primary rounded-full" />
              )}
            </div>
          </div>

          {notification.type === 'friend-request' && !notification.is_read && (
            <div className="flex gap-2 mt-3">
              <Button
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  onMarkAsRead(notification.id);
                  toast.success('Friend request accepted');
                }}
              >
                Accept
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={(e) => {
                  e.stopPropagation();
                  onMarkAsRead(notification.id);
                  toast.success('Friend request declined');
                }}
              >
                Decline
              </Button>
            </div>
          )}

          {notification.type === 'match' && (
            <div className="mt-3">
              <Button
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  toast.success('Opening chat...');
                }}
              >
                Send Message
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
