import { Home, Compass, Bell, Mail, User, Settings, LogOut } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/features/auth/context/AuthContext';
import type { Page } from '@/types';

const menuItems: { id: Page; path: string; label: string; icon: typeof Home }[] = [
  { id: 'feed', path: '/feed', label: 'Feed', icon: Home },
  { id: 'discover', path: '/discover', label: 'Discover', icon: Compass },
  { id: 'notifications', path: '/notifications', label: 'Notifications', icon: Bell },
  { id: 'inbox', path: '/inbox', label: 'Inbox', icon: Mail },
  { id: 'profile', path: '/profile', label: 'Profile', icon: User },
  { id: 'settings', path: '/settings', label: 'Settings', icon: Settings },
];

export function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();

  return (
    <aside className="hidden lg:block fixed top-16 left-0 bottom-0 w-64 bg-card border-r border-border z-40">
      <div className="flex flex-col h-full p-4">
        {/* Menu items */}
        <nav className="space-y-2 flex-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Button
                key={item.id}
                variant={isActive ? 'secondary' : 'ghost'}
                className="w-full justify-start"
                onClick={() => navigate(item.path)}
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
          onClick={logout}
        >
          <LogOut className="h-5 w-5 mr-3" />
          Logout
        </Button>
      </div>
    </aside>
  );
}
