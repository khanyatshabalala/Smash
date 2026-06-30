import { PostComposer } from './PostComposer';
import { PostCard } from './PostCard';
import { SuggestedUsers } from './SuggestedUsers';
import { Card, CardContent } from '@/components/ui/card';
import { mockPosts, currentUser } from '@/lib/mockData';

export function FeedPage() {
  const allPosts = [...mockPosts].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  return (
    <div className="min-h-screen w-full overflow-x-hidden">
      <div className="p-4 space-y-6 w-full">
        {/* Post composer */}
        <PostComposer />

        {/* Posts */}
        <div className="space-y-4 w-full">
          {allPosts.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <div className="max-w-sm mx-auto space-y-4">
                  <div className="text-4xl">📱</div>
                  <h3>No posts yet</h3>
                  <p className="text-muted-foreground">
                    Start following people or create your first post to see content here!
                  </p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <>
              {allPosts.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  isOwner={post.userId === currentUser.id}
                />
              ))}

              {/* Suggested for you - shown after all posts */}
              <SuggestedUsers />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
