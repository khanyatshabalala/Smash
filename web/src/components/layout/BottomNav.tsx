import { useState, useEffect } from 'react';
import { Home, Compass, Bell, User, Settings } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import * as notificationsService from '@/services/notifications.service';
import type { Page } from '@/types';

const navItems: { id: Page; path: string; label: string; icon: typeof Home }[] = [
  { id: 'feed', path: '/feed', label: 'Feed', icon: Home },
  { id: 'discover', path: '/discover', label: 'Discover', icon: Compass },
  { id: 'notifications', path: '/notifications', label: 'Notifications', icon: Bell },
  { id: 'profile', path: '/profile', label: 'Profile', icon: User },
  { id: 'settings', path: '/settings', label: 'Settings', icon: Settings },
];

export function BottomNav() {
  const location = useLocation();
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    notificationsService.getUnreadCount()
      .then((res) => setUnreadCount(res.unread_count))
      .catch(() => {});

    const interval = setInterval(() => {
      notificationsService.getUnreadCount()
        .then((res) => setUnreadCount(res.unread_count))
        .catch(() => {});
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-card border-t border-border z-50 lg:hidden">
      <div className="flex items-center justify-around h-16 px-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          
          return (
            <Button
              key={item.id}
              variant="ghost"
              size="sm"
              onClick={() => navigate(item.path)}
              className={`flex-1 flex flex-col items-center gap-1 h-full rounded-none relative ${
                isActive ? 'text-primary' : 'text-muted-foreground'
              }`}
            >
              {item.id === 'notifications' && unreadCount > 0 && (
                <Badge
                  variant="destructive"
                  className="absolute top-1 right-1/4 h-4 w-4 flex items-center justify-center p-0 text-[10px]"
                >
                  {unreadCount > 9 ? '9+' : unreadCount}
                </Badge>
              )}
              <Icon className={`h-5 w-5 ${isActive ? 'fill-current' : ''}`} />
              <span className="text-[10px]">{item.label}</span>
            </Button>
          );
        })}
      </div>
    </nav>
  );
}
