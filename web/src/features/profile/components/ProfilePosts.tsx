import { Pin } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { PostCard } from '@/features/feed/components/PostCard';
import type { Post } from '@/types';

interface ProfilePostsProps {
  posts: Post[];
}

export function ProfilePosts({ posts }: ProfilePostsProps) {
  const pinnedPosts = posts.filter((post) => post.is_pinned).slice(0, 3);
  const regularPosts = posts.filter((post) => !post.is_pinned);

  if (posts.length === 0) {
    return (
      <Card>
        <CardContent className="p-12 text-center">
          <div className="max-w-sm mx-auto space-y-4">
            <div className="text-4xl">📝</div>
            <h3>No posts yet</h3>
            <p className="text-muted-foreground">
              Share your first post to see it here!
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {pinnedPosts.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Pin className="h-4 w-4 text-primary" />
            <h3>Pinned Posts</h3>
          </div>
          {pinnedPosts.map((post) => (
            <PostCard key={post.id} post={post} isOwner />
          ))}
        </div>
      )}

      {regularPosts.length > 0 && (
        <div className="space-y-4">
          {pinnedPosts.length > 0 && <h3>All Posts</h3>}
          {regularPosts.map((post) => (
            <PostCard key={post.id} post={post} isOwner />
          ))}
        </div>
      )}
    </div>
  );
}
