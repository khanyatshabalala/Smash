import { useState } from 'react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Card, CardContent } from '@/components/ui/card';
import { ProfileHeader } from './ProfileHeader';
import { ProfileAbout } from './ProfileAbout';
import { ProfilePosts } from './ProfilePosts';
import { ProfileMedia } from './ProfileMedia';
import { currentUser, mockPosts } from '@/lib/mockData';
import type { User } from '@/types';

export function ProfilePage() {
  const [user, setUser] = useState(currentUser);

  const userPosts = mockPosts.filter((post) => post.userId === user.id);
  const mediaPosts = userPosts.filter((post) => post.mediaUrl);

  const handleBioUpdate = (bio: string) => {
    setUser({ ...user, bio });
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
              postsCount={userPosts.length}
              onBioUpdate={handleBioUpdate}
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
            <ProfilePosts posts={userPosts} />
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
