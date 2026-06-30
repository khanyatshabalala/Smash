import { Pin, Edit, Trash, MoreVertical } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { UserAvatar } from '@/components/common/UserAvatar';
import { formatTimestamp } from '@/lib/utils';
import { toast } from 'sonner';
import type { Post } from '@/types';

interface PostHeaderProps {
  post: Post;
  isOwner: boolean;
}

export function PostHeader({ post, isOwner }: PostHeaderProps) {
  const handlePin = () => {
    toast.success(post.isPinned ? 'Post unpinned' : 'Post pinned to profile');
  };

  const handleEdit = () => {
    toast.info('Edit functionality coming soon');
  };

  const handleDelete = () => {
    toast.success('Post deleted');
  };

  return (
    <div className="flex items-start justify-between gap-2">
      <div className="flex gap-3 min-w-0 flex-1">
        <UserAvatar user={post.user} size="md" className="flex-shrink-0" />
        
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h4 className="font-medium truncate">{post.user.name} {post.user.surname}</h4>
            {post.isPinned && (
              <Pin className="h-3 w-3 text-primary flex-shrink-0" />
            )}
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>{formatTimestamp(post.timestamp)}</span>
            <span>•</span>
            <Badge variant="secondary" className="text-xs">
              {post.privacy}
            </Badge>
          </div>
        </div>
      </div>

      {isOwner && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="flex-shrink-0">
              <MoreVertical className="h-5 w-5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={handlePin}>
              <Pin className="h-4 w-4 mr-2" />
              {post.isPinned ? 'Unpin' : 'Pin to profile'}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleEdit}>
              <Edit className="h-4 w-4 mr-2" />
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleDelete} className="text-destructive">
              <Trash className="h-4 w-4 mr-2" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </div>
  );
}
