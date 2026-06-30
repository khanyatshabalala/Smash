import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { UserAvatar } from '@/components/common/UserAvatar';
import type { User } from '@/types';

interface ChatHeaderProps {
  user: User;
  onBack: () => void;
}

export function ChatHeader({ user, onBack }: ChatHeaderProps) {
  return (
    <div className="p-4 border-b flex items-center gap-3">
      <Button
        variant="ghost"
        size="icon"
        className="md:hidden"
        onClick={onBack}
      >
        <ArrowLeft className="h-5 w-5" />
      </Button>

      <UserAvatar user={user} size="md" />

      <div className="flex-1">
        <h4>{user.name} {user.surname}</h4>
        <p className="text-xs text-muted-foreground">Active now</p>
      </div>
    </div>
  );
}
