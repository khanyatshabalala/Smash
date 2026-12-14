import { useState, useEffect } from 'react';
import { CheckCheck } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { NotificationItem } from './NotificationItem';
import { toast } from 'sonner';
import * as notificationsService from '@/services/notifications.service';
import type { Notification } from '@/types';

export function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    notificationsService.getNotifications()
      .then((res) => {
        const mapped: Notification[] = res.results.map((n) => ({
          id: n.id,
          type: n.type as Notification['type'],
          actor: {
            id: n.actor.id,
            username: n.actor.username || '',
            first_name: n.actor.first_name,
            last_name: n.actor.last_name,
            profile_image: n.actor.profile_image || null,
          },
          created_at: n.created_at,
          is_read: n.is_read,
          post_id: n.post_id || null,
          comment_id: n.comment_id || null,
          message: n.message,
        }));
        setNotifications(mapped);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const markAsRead = (id: number) => {
    notificationsService.markAsRead(id).catch(console.error);
    setNotifications((prev) =>
      prev.map((notif) => (notif.id === id ? { ...notif, is_read: true } : notif))
    );
  };

  const markAllAsRead = () => {
    notificationsService.markAllAsRead().catch(console.error);
    setNotifications((prev) => prev.map((notif) => ({ ...notif, is_read: true })));
    toast.success('All notifications marked as read');
  };

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  if (loading) {
    return <div className="p-8 text-center text-muted-foreground">Loading...</div>;
  }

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
                  <NotificationItem
                    key={notification.id}
                    notification={notification}
                    onMarkAsRead={markAsRead}
                  />
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
