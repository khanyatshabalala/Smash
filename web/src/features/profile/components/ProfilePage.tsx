import { useState, useEffect } from 'react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Card, CardContent } from '@/components/ui/card';
import { ProfileHeader } from './ProfileHeader';
import { ProfileAbout } from './ProfileAbout';
import { ProfilePosts } from './ProfilePosts';
import { ProfileMedia } from './ProfileMedia';
import { useAuth } from '@/features/auth/context/AuthContext';
import { apiClient } from '@/services/api';
import type { PostResponse, PaginatedResponse } from '@/services/posts.service';
import type { User } from '@/types';

export function ProfilePage() {
  const { user: authUser, updateUser } = useAuth();
  const [user, setUser] = useState<User | null>(authUser);
  const [posts, setPosts] = useState<PostResponse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authUser) {
      setUser(authUser);
      apiClient<PaginatedResponse<PostResponse>>(`/posts/?user=${authUser.id}`)
        .then((res) => setPosts(res.results))
        .catch(console.error)
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [authUser]);

  if (loading) {
    return <div className="p-8 text-center text-muted-foreground">Loading...</div>;
  }

  if (!user) {
    return <div className="p-8 text-center text-muted-foreground">Not logged in</div>;
  }

  const mediaPosts = posts.filter((post) => post.media);

  const handleBioUpdate = (bio: string) => {
    setUser({ ...user, bio });
  };

  const handleUserUpdate = (updatedUser: User) => {
    setUser(updatedUser);
    updateUser(updatedUser); // Update global auth context too
  };

  const handleAboutUpdate = (fields: Partial<User>) => {
    setUser({ ...user, ...fields });
  };

  return (
    <div className="min-h-screen">
      <div className="max-w-4xl mx-auto p-4 space-y-6">
        {/* Profile Header */}
        <Card>
          <CardContent className="p-6">
            <ProfileHeader
              user={user}
              postsCount={posts.length}
              onBioUpdate={handleBioUpdate}
              onUserUpdate={handleUserUpdate}
            />
          </CardContent>
        </Card>

        {/* Profile Tabs */}
        <Tabs defaultValue="posts">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="posts">Posts</TabsTrigger>
            <TabsTrigger value="about">About</TabsTrigger>
            <TabsTrigger value="media">Media</TabsTrigger>
          </TabsList>

          <TabsContent value="posts" className="space-y-4 mt-4">
            <ProfilePosts posts={posts} />
          </TabsContent>

          <TabsContent value="about" className="mt-4">
            <ProfileAbout user={user} onUpdate={handleAboutUpdate} />
          </TabsContent>

          <TabsContent value="media" className="mt-4">
            <ProfileMedia mediaPosts={mediaPosts} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
