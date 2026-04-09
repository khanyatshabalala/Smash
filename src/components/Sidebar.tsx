import { Home, Compass, Bell, Mail, User, Settings, LogOut } from 'lucide-react';
import { Button } from './ui/button';
import type { Page } from '../App';

interface SidebarProps {
  currentPage: Page;
  onPageChange: (page: Page) => void;
  onLogout: () => void;
}

const menuItems = [
  { id: 'feed' as Page, label: 'Feed', icon: Home },
  { id: 'discover' as Page, label: 'Discover', icon: Compass },
  { id: 'notifications' as Page, label: 'Notifications', icon: Bell },
  { id: 'inbox' as Page, label: 'Inbox', icon: Mail },
  { id: 'profile' as Page, label: 'Profile', icon: User },
  { id: 'settings' as Page, label: 'Settings', icon: Settings },
];

export function Sidebar({ currentPage, onPageChange, onLogout }: SidebarProps) {
  return (
    <aside className="hidden lg:block fixed top-16 left-0 bottom-0 w-64 bg-card border-r border-border z-40">
      <div className="flex flex-col h-full p-4">
        {/* Menu items */}
        <nav className="space-y-2 flex-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <Button
                key={item.id}
                variant={currentPage === item.id ? 'secondary' : 'ghost'}
                className="w-full justify-start"
                onClick={() => onPageChange(item.id)}
              >
                <Icon className="h-5 w-5 mr-3" />
                {item.label}
              </Button>
            );
          })}
        </nav>

        {/* Logout button */}
        <Button
          variant="ghost"
          className="w-full justify-start text-destructive hover:text-destructive hover:bg-destructive/10"
          onClick={onLogout}
        >
          <LogOut className="h-5 w-5 mr-3" />
          Logout
        </Button>
      </div>
    </aside>
  );
}
