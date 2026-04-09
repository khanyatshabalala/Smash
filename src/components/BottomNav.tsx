import { Home, Compass, Bell, User, Settings } from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import type { Page } from '../App';

interface BottomNavProps {
  currentPage: Page;
  onPageChange: (page: Page) => void;
  notificationCount?: number;
}

const navItems = [
  { id: 'feed' as Page, label: 'Feed', icon: Home },
  { id: 'discover' as Page, label: 'Discover', icon: Compass },
  { id: 'notifications' as Page, label: 'Notifications', icon: Bell },
  { id: 'profile' as Page, label: 'Profile', icon: User },
  { id: 'settings' as Page, label: 'Settings', icon: Settings },
];

export function BottomNav({ currentPage, onPageChange, notificationCount = 0 }: BottomNavProps) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-card border-t border-border z-50 lg:hidden">
      <div className="flex items-center justify-around h-16 px-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPage === item.id;
          
          return (
            <Button
              key={item.id}
              variant="ghost"
              size="sm"
              onClick={() => onPageChange(item.id)}
              className={`flex-1 flex flex-col items-center gap-1 h-full rounded-none relative ${
                isActive ? 'text-primary' : 'text-muted-foreground'
              }`}
            >
              {item.id === 'notifications' && notificationCount > 0 && (
                <Badge
                  variant="destructive"
                  className="absolute top-1 right-1/4 h-4 w-4 flex items-center justify-center p-0 text-[10px]"
                >
                  {notificationCount > 9 ? '9+' : notificationCount}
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
