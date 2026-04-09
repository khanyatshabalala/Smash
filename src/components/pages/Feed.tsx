import { PostComposer } from '../PostComposer';
import { PostCard } from '../PostCard';
import { Card, CardContent } from '../ui/card';
import { Avatar, AvatarFallback } from '../ui/avatar';
import { Button } from '../ui/button';
import { UserPlus, User } from 'lucide-react';
import { mockPosts, mockUsers, currentUser } from '../../lib/mockData';

export function Feed() {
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
              <Card>
                <CardContent className="p-6 space-y-4">
                  <h3>Suggested for you</h3>
                  <div className="space-y-4">
                    {mockUsers.slice(0, 5).map((user) => (
                      <div key={user.id} className="flex items-center gap-3">
                        <Avatar className="h-12 w-12 flex-shrink-0">
                          <AvatarFallback>
                            <User className="h-5 w-5" />
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <h5 className="truncate">
                            {user.name} {user.surname}
                          </h5>
                          <p className="text-sm text-muted-foreground truncate">
                            {user.bio}
                          </p>
                        </div>
                        <Button size="sm" variant="outline" className="flex-shrink-0">
                          <UserPlus className="h-4 w-4 sm:mr-2" />
                          <span className="hidden sm:inline">Follow</span>
                        </Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
