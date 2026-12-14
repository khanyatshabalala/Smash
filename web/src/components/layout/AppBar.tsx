import { useState, useEffect } from 'react';
import { Bell, Mail, Search, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { UserAvatar } from '@/components/common/UserAvatar';
import { useAuth } from '@/features/auth/context/AuthContext';
import * as notificationsService from '@/services/notifications.service';

export function AppBar() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    notificationsService.getUnreadCount()
      .then((res) => setUnreadCount(res.unread_count))
      .catch(() => {});

    // Poll every 30 seconds
    const interval = setInterval(() => {
      notificationsService.getUnreadCount()
        .then((res) => setUnreadCount(res.unread_count))
        .catch(() => {});
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  return (
    <header className="fixed top-0 left-0 right-0 h-16 bg-card border-b border-border z-50">
      <div className="h-full max-w-7xl mx-auto px-4 flex items-center gap-4">
        {/* Logo */}
        <h1
          className="text-2xl font-semibold cursor-pointer"
          onClick={() => navigate('/feed')}
        >
          Smash
        </h1>

        {/* Search - hidden on mobile */}
        <div className="hidden md:flex flex-1 max-w-md">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search Smash..."
              className="pl-9 bg-input-background"
            />
          </div>
        </div>

        {/* Right side icons */}
        <div className="ml-auto flex items-center gap-2">
          {/* Search button for mobile */}
          <Button variant="ghost" size="icon" className="md:hidden">
            <Search className="h-5 w-5" />
          </Button>

          {/* Inbox */}
          <Button
            variant="ghost"
            size="icon"
            className="relative"
            onClick={() => navigate('/inbox')}
          >
            <Mail className="h-5 w-5" />
          </Button>

          {/* Notifications - desktop only */}
          <Button
            variant="ghost"
            size="icon"
            className="relative hidden lg:flex"
            onClick={() => navigate('/notifications')}
          >
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <Badge
                variant="destructive"
                className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
              >
                {unreadCount > 9 ? '9+' : unreadCount}
              </Badge>
            )}
          </Button>

          {/* User avatar - desktop only */}
          <Button
            variant="ghost"
            size="icon"
            className="rounded-full hidden lg:flex"
            onClick={() => navigate('/profile')}
          >
            <UserAvatar user={user} size="sm" />
          </Button>
        </div>
      </div>
    </header>
  );
}
