import { useState } from 'react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Card, CardContent } from '@/components/ui/card';
import { ProfileCard } from './ProfileCard';
import { SmashPassButtons } from './SmashPassButtons';
import { DiscoverFilters } from './DiscoverFilters';
import { FindFriends } from './FindFriends';
import { mockDiscoverProfiles } from '@/lib/mockData';
import { toast } from 'sonner';
import type { DiscoverProfile } from '@/types';

export function DiscoverPage() {
  const [discoverProfiles] = useState<DiscoverProfile[]>(mockDiscoverProfiles);
  const [currentProfileIndex, setCurrentProfileIndex] = useState(0);
  const [activeFilters, setActiveFilters] = useState<string[]>([]);

  const currentProfile = discoverProfiles[currentProfileIndex];

  const handleSmash = () => {
    if (!currentProfile) return;
    
    toast.success(`You smashed ${currentProfile.user.name}!`, {
      description: 'If they smash you back, you\'ll be a match!'
    });
    
    setCurrentProfileIndex((prev) => prev + 1);
  };

  const handlePass = () => {
    if (!currentProfile) return;
    setCurrentProfileIndex((prev) => prev + 1);
  };

  const toggleFilter = (filter: string) => {
    setActiveFilters((prev) =>
      prev.includes(filter) ? prev.filter((f) => f !== filter) : [...prev, filter]
    );
  };

  return (
    <div className="min-h-screen">
      <div className="p-4">
        <Tabs defaultValue="discover">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="discover">Discover</TabsTrigger>
            <TabsTrigger value="friends">Find Friends</TabsTrigger>
          </TabsList>

          {/* Discover Tab */}
          <TabsContent value="discover" className="mt-6">
            <div className="space-y-6">
              <DiscoverFilters activeFilters={activeFilters} onToggleFilter={toggleFilter} />

              {currentProfile ? (
                <ProfileCard profile={currentProfile} />
              ) : (
                <Card>
                  <CardContent className="p-12 text-center">
                    <div className="max-w-sm mx-auto space-y-4">
                      <div className="text-4xl">🎉</div>
                      <h3>You've seen everyone!</h3>
                      <p className="text-muted-foreground">
                        Check back later for more profiles to discover.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              )}

              {currentProfile && <SmashPassButtons onSmash={handleSmash} onPass={handlePass} />}

              {/* Spacer for fixed buttons on mobile */}
              {currentProfile && <div className="h-20 lg:hidden" />}
            </div>
          </TabsContent>

          {/* Find Friends Tab */}
          <TabsContent value="friends" className="mt-6">
            <FindFriends />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
