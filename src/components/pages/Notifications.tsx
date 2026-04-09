import { useState } from 'react';
import { Heart, MessageCircle, Share2, UserPlus, Zap, Mail, CheckCheck, User } from 'lucide-react';
import { Card, CardContent } from '../ui/card';
import { Avatar, AvatarFallback } from '../ui/avatar';
import { Button } from '../ui/button';
import { toast } from 'sonner';
import { mockNotifications } from '../../lib/mockData';
import type { NotificationType } from '../../types';

export function Notifications() {
  const [notifications, setNotifications] = useState(mockNotifications);

  const getNotificationIcon = (type: NotificationType) => {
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
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    if (minutes > 0) return `${minutes}m ago`;
    return 'Just now';
  };

  const markAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((notif) => (notif.id === id ? { ...notif, read: true } : notif))
    );
  };

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((notif) => ({ ...notif, read: true })));
    toast.success('All notifications marked as read');
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="min-h-screen">
      <div className="max-w-3xl mx-auto p-4">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2>Notifications</h2>
            {unreadCount > 0 && (
              <p className="text-sm text-muted-foreground mt-1">
                {unreadCount} unread {unreadCount === 1 ? 'notification' : 'notifications'}
              </p>
            )}
          </div>
          {unreadCount > 0 && (
            <Button variant="outline" size="sm" onClick={markAllAsRead}>
              <CheckCheck className="h-4 w-4 mr-2" />
              Mark all as read
            </Button>
          )}
        </div>

        {notifications.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <div className="max-w-sm mx-auto space-y-4">
                <div className="text-4xl">🔔</div>
                <h3>No notifications yet</h3>
                <p className="text-muted-foreground">
                  When someone interacts with your posts or sends you a request, you'll see it here.
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="p-0">
              <div className="divide-y">
                  {notifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={`p-4 transition-colors ${
                      !notification.read ? 'bg-primary/5' : 'hover:bg-muted/50'
                    }`}
                    onClick={() => !notification.read && markAsRead(notification.id)}
                  >
                    <div className="flex gap-3">
                      <Avatar className="h-10 w-10">
                        <AvatarFallback>
                          <User className="h-4 w-4" />
                        </AvatarFallback>
                      </Avatar>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start gap-2">
                          <div className="flex-1">
                            <p className="text-sm">
                              <span className="font-medium">
                                {notification.fromUser.name} {notification.fromUser.surname}
                              </span>{' '}
                              <span className="text-muted-foreground">{notification.message}</span>
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">
                              {formatTimestamp(notification.timestamp)}
                            </p>
                          </div>

                          <div className="flex items-center gap-2">
                            {getNotificationIcon(notification.type)}
                            {!notification.read && (
                              <div className="h-2 w-2 bg-primary rounded-full" />
                            )}
                          </div>
                        </div>

                        {notification.type === 'friend-request' && !notification.read && (
                          <div className="flex gap-2 mt-3">
                            <Button
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                markAsRead(notification.id);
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
                                markAsRead(notification.id);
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
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
