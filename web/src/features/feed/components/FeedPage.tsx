import { useState, useEffect, useCallback } from 'react';
import { PostComposer } from './PostComposer';
import { PostCard } from './PostCard';
import { SuggestedUsers } from './SuggestedUsers';
import { Card, CardContent } from '@/components/ui/card';
import { useAuth } from '@/features/auth/context/AuthContext';
import * as postsService from '@/services/posts.service';

export function FeedPage() {
  const { user } = useAuth();
  const [posts, setPosts] = useState<postsService.PostResponse[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPosts = useCallback(() => {
    postsService.getPosts()
      .then((res) => setPosts(res.results))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  if (loading) {
    return <div className="p-8 text-center text-muted-foreground">Loading...</div>;
  }

  return (
    <div className="min-h-screen w-full overflow-x-hidden">
      <div className="p-4 space-y-6 w-full">
        {/* Post composer */}
        <PostComposer onPostCreated={fetchPosts} />

        {/* Posts */}
        <div className="space-y-4 w-full">
          {posts.length === 0 ? (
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
              {posts.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  isOwner={post.user.id === Number(user?.id)}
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
