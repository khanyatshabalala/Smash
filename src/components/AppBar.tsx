import { Bell, Mail, Search, User } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Avatar, AvatarFallback } from './ui/avatar';
import type { Page } from '../App';

interface AppBarProps {
  onPageChange: (page: Page) => void;
}

export function AppBar({ onPageChange }: AppBarProps) {
  return (
    <header className="fixed top-0 left-0 right-0 h-16 bg-card border-b border-border z-50">
      <div className="h-full max-w-7xl mx-auto px-4 flex items-center gap-4">
        {/* Logo */}
        <h1
          className="text-2xl font-semibold cursor-pointer"
          onClick={() => onPageChange('feed')}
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
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
          >
            <Search className="h-5 w-5" />
          </Button>

          {/* Inbox */}
          <Button
            variant="ghost"
            size="icon"
            className="relative"
            onClick={() => onPageChange('inbox')}
          >
            <Mail className="h-5 w-5" />
            <Badge
              variant="destructive"
              className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
            >
              2
            </Badge>
          </Button>

          {/* Notifications - desktop only */}
          <Button
            variant="ghost"
            size="icon"
            className="relative hidden lg:flex"
            onClick={() => onPageChange('notifications')}
          >
            <Bell className="h-5 w-5" />
            <Badge
              variant="destructive"
              className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
            >
              2
            </Badge>
          </Button>

          {/* User avatar - desktop only */}
          <Button
            variant="ghost"
            size="icon"
            className="rounded-full hidden lg:flex"
            onClick={() => onPageChange('profile')}
          >
            <Avatar className="h-8 w-8">
              <AvatarFallback>
                <User className="h-4 w-4" />
              </AvatarFallback>
            </Avatar>
          </Button>
        </div>
      </div>
    </header>
  );
}
