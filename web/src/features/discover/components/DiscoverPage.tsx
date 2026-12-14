import { useState, useEffect } from 'react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Card, CardContent } from '@/components/ui/card';
import { ProfileCard } from './ProfileCard';
import { SmashPassButtons } from './SmashPassButtons';
import { DiscoverFilters } from './DiscoverFilters';
import { FindFriends } from './FindFriends';
import * as matchingService from '@/services/matching.service';
import { toast } from 'sonner';
import type { DiscoverProfile } from '@/types';

export function DiscoverPage() {
  const [discoverProfiles, setDiscoverProfiles] = useState<DiscoverProfile[]>([]);
  const [currentProfileIndex, setCurrentProfileIndex] = useState(0);
  const [activeFilters, setActiveFilters] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    matchingService.getDiscoverProfiles()
      .then((profiles) => {
        setDiscoverProfiles(profiles);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const currentProfile = discoverProfiles[currentProfileIndex];

  const handleSmash = () => {
    if (!currentProfile) return;
    
    matchingService.smashProfile(currentProfile.id)
      .then((res) => {
        if (res.matched) {
          toast.success(`It's a match with ${currentProfile.first_name}! 🎉`);
        } else {
          toast.success(`You smashed ${currentProfile.first_name}!`, {
            description: "If they smash you back, you'll be a match!"
          });
        }
      })
      .catch(console.error);
    
    setCurrentProfileIndex((prev) => prev + 1);
  };

  const handlePass = () => {
    if (!currentProfile) return;
    
    matchingService.passProfile(currentProfile.id).catch(console.error);
    setCurrentProfileIndex((prev) => prev + 1);
  };

  const toggleFilter = (filter: string) => {
    setActiveFilters((prev) =>
      prev.includes(filter) ? prev.filter((f) => f !== filter) : [...prev, filter]
    );
  };

  if (loading) {
    return <div className="p-8 text-center text-muted-foreground">Loading...</div>;
  }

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
