import { User } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

const MEDIA_BASE = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:8000';

interface AvatarUser {
  first_name: string;
  last_name: string;
  profile_image?: string | null;
}

interface UserAvatarProps {
  user?: AvatarUser | null;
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

function getImageUrl(image: string | null | undefined): string | undefined {
  if (!image) return undefined;
  // If already a full URL, use as-is
  if (image.startsWith('http://') || image.startsWith('https://')) return image;
  // Otherwise prepend the backend base URL
  return `${MEDIA_BASE}${image.startsWith('/') ? '' : '/'}${image}`;
}

export function UserAvatar({ user, size = 'md', className }: UserAvatarProps) {
  const imageUrl = getImageUrl(user?.profile_image);

  return (
    <Avatar className={`${sizeClasses[size]} ${className ?? ''}`}>
      {imageUrl && <AvatarImage src={imageUrl} alt={`${user?.first_name} ${user?.last_name}`} />}
      <AvatarFallback>
        <User className={iconSizes[size]} />
      </AvatarFallback>
    </Avatar>
  );
}
