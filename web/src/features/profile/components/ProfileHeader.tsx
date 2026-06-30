import { useState } from 'react';
import { Camera, Edit } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { UserAvatar } from '@/components/common/UserAvatar';
import { toast } from 'sonner';
import type { User } from '@/types';

interface ProfileHeaderProps {
  user: User;
  postsCount: number;
  onBioUpdate: (bio: string) => void;
}

export function ProfileHeader({ user, postsCount, onBioUpdate }: ProfileHeaderProps) {
  const [isEditingBio, setIsEditingBio] = useState(false);
  const [bioText, setBioText] = useState(user.bio || '');

  const handleSaveBio = () => {
    onBioUpdate(bioText);
    setIsEditingBio(false);
    toast.success('Bio updated');
  };

  return (
    <div className="flex flex-col md:flex-row gap-6">
      <div className="flex flex-col items-center gap-3">
        <UserAvatar user={user} size="xl" />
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
            <span className="font-medium">{postsCount}</span>{' '}
            <span className="text-muted-foreground">Posts</span>
          </div>
          <div>
            <span className="font-medium">156</span>{' '}
            <span className="text-muted-foreground">Friends</span>
          </div>
        </div>
      </div>
    </div>
  );
}
