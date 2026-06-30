import { User } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import type { User as UserType } from '@/types';

interface UserAvatarProps {
  user?: UserType | null;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const sizeClasses = {
  sm: 'h-8 w-8',
  md: 'h-10 w-10',
  lg: 'h-12 w-12',
  xl: 'h-32 w-32',
};

const iconSizes = {
  sm: 'h-3 w-3',
  md: 'h-4 w-4',
  lg: 'h-5 w-5',
  xl: 'h-16 w-16',
};

export function UserAvatar({ user, size = 'md', className }: UserAvatarProps) {
  return (
    <Avatar className={`${sizeClasses[size]} ${className ?? ''}`}>
      {user?.profileImage && <AvatarImage src={user.profileImage} alt={`${user.name} ${user.surname}`} />}
      <AvatarFallback>
        <User className={iconSizes[size]} />
      </AvatarFallback>
    </Avatar>
  );
}
