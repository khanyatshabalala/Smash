import { useState } from 'react';
import { Heart, X, UserPlus, UserCheck, UserMinus, Filter, User } from 'lucide-react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../ui/tabs';
import { Card, CardContent } from '../ui/card';
import { Avatar, AvatarFallback } from '../ui/avatar';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import { toast } from 'sonner';
import { mockDiscoverProfiles, mockUsers } from '../../lib/mockData';
import type { DiscoverProfile, FriendStatus } from '../../types';

export function Discover() {
  const [discoverProfiles] = useState<DiscoverProfile[]>(mockDiscoverProfiles);
  const [currentProfileIndex, setCurrentProfileIndex] = useState(0);
  const [friendsList, setFriendsList] = useState<{ user: typeof mockUsers[0]; status: FriendStatus }[]>(
    mockUsers.map((user, i) => ({
      user,
      status: i === 0 ? 'friends' : i === 1 ? 'requested' : i === 2 ? 'incoming' : 'none'
    }))
  );
  const [activeFilters, setActiveFilters] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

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

  const handleFriendAction = (userId: string, action: 'request' | 'accept' | 'remove' | 'unsend') => {
    setFriendsList((prev) =>
      prev.map((item) => {
        if (item.user.id !== userId) return item;
        
        switch (action) {
          case 'request':
            toast.success(`Friend request sent to ${item.user.name}`);
            return { ...item, status: 'requested' as FriendStatus };
          case 'unsend':
            toast.success('Friend request cancelled');
            return { ...item, status: 'none' as FriendStatus };
          case 'accept':
            toast.success(`You are now friends with ${item.user.name}`);
            return { ...item, status: 'friends' as FriendStatus };
          case 'remove':
            toast.success('Friend removed');
            return { ...item, status: 'none' as FriendStatus };
          default:
            return item;
        }
      })
    );
  };

  const toggleFilter = (filter: string) => {
    setActiveFilters((prev) =>
      prev.includes(filter) ? prev.filter((f) => f !== filter) : [...prev, filter]
    );
  };

  const filteredFriends = friendsList.filter((item) =>
    `${item.user.name} ${item.user.surname}`.toLowerCase().includes(searchQuery.toLowerCase())
  );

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
              {/* Filters */}
              <div className="flex gap-2 flex-wrap">
                {['Nearby', 'Interests', 'New'].map((filter) => (
                  <Badge
                    key={filter}
                    variant={activeFilters.includes(filter) ? 'default' : 'outline'}
                    className="cursor-pointer"
                    onClick={() => toggleFilter(filter)}
                  >
                    <Filter className="h-3 w-3 mr-1" />
                    {filter}
                  </Badge>
                ))}
              </div>

              {/* Profile Card */}
              {currentProfile ? (
                <Card className="overflow-hidden">
                  <CardContent className="p-0">
                    <div className="relative aspect-[4/5] lg:aspect-video bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center touch-pan-y">
                      <Avatar className="h-24 w-24 lg:h-32 lg:w-32">
                        <AvatarFallback className="text-4xl">
                          <User className="h-12 w-12 lg:h-16 lg:w-16" />
                        </AvatarFallback>
                      </Avatar>
                    </div>
                    
                    <div className="p-4 lg:p-6 space-y-3 lg:space-y-4">
                      <div>
                        <h2 className="text-xl lg:text-2xl">
                          {currentProfile.user.name} {currentProfile.user.surname}
                        </h2>
                        {currentProfile.user.bio && (
                          <p className="text-muted-foreground mt-1">{currentProfile.user.bio}</p>
                        )}
                      </div>

                      {currentProfile.distance && (
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span>📍 {currentProfile.distance}</span>
                          {currentProfile.mutualFriends && currentProfile.mutualFriends > 0 && (
                            <span>👥 {currentProfile.mutualFriends} mutual friends</span>
                          )}
                        </div>
                      )}

                      {currentProfile.interests && currentProfile.interests.length > 0 && (
                        <div className="flex gap-2 flex-wrap">
                          {currentProfile.interests.map((interest) => (
                            <Badge key={interest} variant="secondary">
                              {interest}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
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

              {/* Action Buttons - Fixed at bottom on mobile, below card on desktop */}
              {currentProfile && (
                <div className="fixed bottom-20 left-0 right-0 p-4 bg-background/95 backdrop-blur-sm border-t lg:static lg:bg-transparent lg:backdrop-blur-none lg:border-t-0">
                  <div className="flex gap-4 max-w-md mx-auto">
                    <Button
                      variant="outline"
                      size="lg"
                      className="flex-1 h-14 text-base"
                      onClick={handlePass}
                    >
                      <X className="h-6 w-6 mr-2" />
                      Pass
                    </Button>
                    <Button
                      size="lg"
                      className="flex-1 h-14 text-base bg-gradient-to-r from-pink-500 to-red-500 hover:from-pink-600 hover:to-red-600"
                      onClick={handleSmash}
                    >
                      <Heart className="h-6 w-6 mr-2" />
                      Smash
                    </Button>
                  </div>
                </div>
              )}

              {/* Spacer for fixed buttons on mobile */}
              {currentProfile && <div className="h-20 lg:hidden" />}
            </div>
          </TabsContent>

          {/* Find Friends Tab */}
          <TabsContent value="friends" className="mt-6">
            <div className="space-y-4">
              {/* Search */}
              <Input
                type="search"
                placeholder="Search for friends..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-input-background"
              />

              {/* Friends list */}
              <div className="grid gap-4 sm:grid-cols-2">
                {filteredFriends.length === 0 ? (
                  <Card className="sm:col-span-2">
                    <CardContent className="p-12 text-center">
                      <div className="max-w-sm mx-auto space-y-4">
                        <div className="text-4xl">🔍</div>
                        <h3>No results found</h3>
                        <p className="text-muted-foreground">
                          Try adjusting your search query.
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                ) : (
                  filteredFriends.map(({ user, status }) => (
                    <Card key={user.id}>
                      <CardContent className="p-4">
                        <div className="flex gap-3">
                          <Avatar className="h-12 w-12 flex-shrink-0">
                            <AvatarFallback>
                              <User className="h-5 w-5" />
                            </AvatarFallback>
                          </Avatar>
                          
                          <div className="flex-1 min-w-0">
                            <h4 className="truncate">
                              {user.name} {user.surname}
                            </h4>
                            <p className="text-sm text-muted-foreground truncate">
                              {user.bio || 'No bio'}
                            </p>
                            
                            <div className="mt-3 flex flex-wrap gap-2">
                              {status === 'none' && (
                                <Button
                                  size="sm"
                                  onClick={() => handleFriendAction(user.id, 'request')}
                                >
                                  <UserPlus className="h-4 w-4 mr-2" />
                                  Add Friend
                                </Button>
                              )}
                              {status === 'requested' && (
                                <div className="flex items-center gap-2">
                                  <Badge variant="secondary">
                                    <UserCheck className="h-3 w-3 mr-1" />
                                    Request Sent
                                  </Badge>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => handleFriendAction(user.id, 'unsend')}
                                  >
                                    Cancel Request
                                  </Button>
                                </div>
                              )}
                              {status === 'incoming' && (
                                <div className="flex gap-2">
                                  <Button
                                    size="sm"
                                    onClick={() => handleFriendAction(user.id, 'accept')}
                                  >
                                    Accept
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => handleFriendAction(user.id, 'remove')}
                                  >
                                    Decline
                                  </Button>
                                </div>
                              )}
                              {status === 'friends' && (
                                <div className="flex items-center gap-2">
                                  <Badge variant="default">
                                    <UserCheck className="h-3 w-3 mr-1" />
                                    Friends
                                  </Badge>
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => handleFriendAction(user.id, 'remove')}
                                  >
                                    <UserMinus className="h-4 w-4" />
                                  </Button>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
