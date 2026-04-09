import { useState } from 'react';
import { Camera, Edit, Pin, User as UserIcon, MapPin, Briefcase, GraduationCap, Eye, EyeOff } from 'lucide-react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../ui/tabs';
import { Card, CardContent } from '../ui/card';
import { Avatar, AvatarFallback } from '../ui/avatar';
import { Button } from '../ui/button';
import { Textarea } from '../ui/textarea';
import { Label } from '../ui/label';
import { Input } from '../ui/input';
import { Switch } from '../ui/switch';
import { PostCard } from '../PostCard';
import { ImageWithFallback } from '../figma/ImageWithFallback';
import { toast } from 'sonner';
import { currentUser, mockPosts } from '../../lib/mockData';

export function Profile() {
  const [user, setUser] = useState(currentUser);
  const [isEditingBio, setIsEditingBio] = useState(false);
  const [bioText, setBioText] = useState(user.bio || '');
  const [aboutFields, setAboutFields] = useState({
    location: user.location || '',
    education: user.education || '',
    workplace: user.workplace || ''
  });
  const [privacySettings, setPrivacySettings] = useState({
    locationVisible: true,
    educationVisible: true,
    workplaceVisible: true
  });

  const userPosts = mockPosts.filter((post) => post.userId === user.id);
  const pinnedPosts = userPosts.filter((post) => post.isPinned).slice(0, 3);
  const regularPosts = userPosts.filter((post) => !post.isPinned);
  const mediaPosts = userPosts.filter((post) => post.mediaUrl);

  const handleSaveBio = () => {
    setUser({ ...user, bio: bioText });
    setIsEditingBio(false);
    toast.success('Bio updated');
  };

  const handleSaveAbout = () => {
    setUser({ ...user, ...aboutFields });
    toast.success('Profile updated');
  };

  return (
    <div className="min-h-screen">
      <div className="max-w-4xl mx-auto p-4 space-y-6">
        {/* Profile Header */}
        <Card>
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row gap-6">
              <div className="flex flex-col items-center gap-3">
                <Avatar className="h-32 w-32">
                  <AvatarFallback className="text-4xl">
                    <UserIcon className="h-16 w-16" />
                  </AvatarFallback>
                </Avatar>
                <Button variant="outline" size="sm">
                  <Camera className="h-4 w-4 mr-2" />
                  Edit Photo
                </Button>
              </div>

              <div className="flex-1 space-y-4">
                <div>
                  <h2>
                    {user.name} {user.surname}
                  </h2>
                  {user.email && (
                    <p className="text-sm text-muted-foreground mt-1">{user.email}</p>
                  )}
                  <p className="text-sm text-muted-foreground">{user.cellNumber}</p>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <Label>Bio</Label>
                    {!isEditingBio && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setIsEditingBio(true)}
                      >
                        <Edit className="h-3 w-3 mr-2" />
                        Edit
                      </Button>
                    )}
                  </div>
                  
                  {isEditingBio ? (
                    <div className="space-y-2">
                      <Textarea
                        value={bioText}
                        onChange={(e) => setBioText(e.target.value)}
                        placeholder="Tell us about yourself..."
                        className="min-h-[100px] resize-none"
                      />
                      <div className="flex gap-2">
                        <Button size="sm" onClick={handleSaveBio}>
                          Save
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setBioText(user.bio || '');
                            setIsEditingBio(false);
                          }}
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      {user.bio || 'No bio yet. Click edit to add one!'}
                    </p>
                  )}
                </div>

                <div className="flex gap-6 text-sm">
                  <div>
                    <span className="font-medium">{userPosts.length}</span>{' '}
                    <span className="text-muted-foreground">Posts</span>
                  </div>
                  <div>
                    <span className="font-medium">156</span>{' '}
                    <span className="text-muted-foreground">Friends</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Profile Tabs */}
        <Tabs defaultValue="posts">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="posts">Posts</TabsTrigger>
            <TabsTrigger value="about">About</TabsTrigger>
            <TabsTrigger value="media">Media</TabsTrigger>
          </TabsList>

          {/* Posts Tab */}
          <TabsContent value="posts" className="space-y-4 mt-4">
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

            {userPosts.length === 0 && (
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
            )}
          </TabsContent>

          {/* About Tab */}
          <TabsContent value="about" className="mt-4">
            <Card>
              <CardContent className="p-6 space-y-6">
                <div>
                  <h3 className="mb-4">Profile Information</h3>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="location" className="flex items-center gap-2">
                          <MapPin className="h-4 w-4" />
                          Location
                        </Label>
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={privacySettings.locationVisible}
                            onCheckedChange={(checked) =>
                              setPrivacySettings({ ...privacySettings, locationVisible: checked })
                            }
                          />
                          {privacySettings.locationVisible ? (
                            <Eye className="h-4 w-4 text-muted-foreground" />
                          ) : (
                            <EyeOff className="h-4 w-4 text-muted-foreground" />
                          )}
                        </div>
                      </div>
                      <Input
                        id="location"
                        value={aboutFields.location}
                        onChange={(e) =>
                          setAboutFields({ ...aboutFields, location: e.target.value })
                        }
                        placeholder="City, Country"
                      />
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="education" className="flex items-center gap-2">
                          <GraduationCap className="h-4 w-4" />
                          Education
                        </Label>
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={privacySettings.educationVisible}
                            onCheckedChange={(checked) =>
                              setPrivacySettings({ ...privacySettings, educationVisible: checked })
                            }
                          />
                          {privacySettings.educationVisible ? (
                            <Eye className="h-4 w-4 text-muted-foreground" />
                          ) : (
                            <EyeOff className="h-4 w-4 text-muted-foreground" />
                          )}
                        </div>
                      </div>
                      <Input
                        id="education"
                        value={aboutFields.education}
                        onChange={(e) =>
                          setAboutFields({ ...aboutFields, education: e.target.value })
                        }
                        placeholder="University or School"
                      />
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="workplace" className="flex items-center gap-2">
                          <Briefcase className="h-4 w-4" />
                          Workplace
                        </Label>
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={privacySettings.workplaceVisible}
                            onCheckedChange={(checked) =>
                              setPrivacySettings({ ...privacySettings, workplaceVisible: checked })
                            }
                          />
                          {privacySettings.workplaceVisible ? (
                            <Eye className="h-4 w-4 text-muted-foreground" />
                          ) : (
                            <EyeOff className="h-4 w-4 text-muted-foreground" />
                          )}
                        </div>
                      </div>
                      <Input
                        id="workplace"
                        value={aboutFields.workplace}
                        onChange={(e) =>
                          setAboutFields({ ...aboutFields, workplace: e.target.value })
                        }
                        placeholder="Company or Organization"
                      />
                    </div>

                    <Button onClick={handleSaveAbout}>Save Changes</Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Media Tab */}
          <TabsContent value="media" className="mt-4">
            {mediaPosts.length === 0 ? (
              <Card>
                <CardContent className="p-12 text-center">
                  <div className="max-w-sm mx-auto space-y-4">
                    <div className="text-4xl">🖼️</div>
                    <h3>No media yet</h3>
                    <p className="text-muted-foreground">
                      Photos and videos you post will appear here.
                    </p>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {mediaPosts.map((post) => (
                  <div
                    key={post.id}
                    className="aspect-square rounded-lg overflow-hidden bg-muted cursor-pointer hover:opacity-90 transition-opacity"
                  >
                    <ImageWithFallback
                      src={post.mediaUrl!}
                      alt="Media post"
                      className="w-full h-full object-cover"
                    />
                  </div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
