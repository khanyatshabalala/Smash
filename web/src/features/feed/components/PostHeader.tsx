import { Pin, Edit, Trash, MoreVertical } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { UserAvatar } from '@/components/common/UserAvatar';
import { formatTimestamp } from '@/lib/utils';
import { toast } from 'sonner';
import * as postsService from '@/services/posts.service';
import type { PostResponse } from '@/services/posts.service';

interface PostHeaderProps {
  post: PostResponse;
  isOwner: boolean;
  onPostUpdated?: () => void;
}

export function PostHeader({ post, isOwner, onPostUpdated }: PostHeaderProps) {
  const handlePin = async () => {
    try {
      await postsService.updatePost(post.id, { is_pinned: !post.is_pinned });
      toast.success(post.is_pinned ? 'Post unpinned' : 'Post pinned to profile');
      onPostUpdated?.();
    } catch {
      toast.error('Failed to update post');
    }
  };

  const handleDelete = async () => {
    try {
      await postsService.deletePost(post.id);
      toast.success('Post deleted');
      onPostUpdated?.();
    } catch {
      toast.error('Failed to delete post');
    }
  };

  return (
    <div className="flex items-start justify-between gap-2">
      <div className="flex gap-3 min-w-0 flex-1">
        <UserAvatar user={post.user} size="md" className="flex-shrink-0" />
        
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h4 className="font-medium truncate">{post.user.first_name} {post.user.last_name}</h4>
            {post.is_pinned && (
              <Pin className="h-3 w-3 text-primary flex-shrink-0" />
            )}
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>{formatTimestamp(post.created_at)}</span>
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
              {post.is_pinned ? 'Unpin' : 'Pin to profile'}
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
