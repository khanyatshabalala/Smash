import { useState, useEffect, useRef } from 'react';
import { Edit } from 'lucide-react';import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { UserAvatar } from '@/components/common/UserAvatar';
import { EmojiPicker } from '@/components/common/EmojiPicker';
import { toast } from 'sonner';
import * as authService from '@/services/auth.service';
import * as friendsService from '@/services/friends.service';
import { apiClient } from '@/services/api';
import type { User } from '@/types';

interface ProfileHeaderProps {
  user: User;
  postsCount: number;
  onBioUpdate: (bio: string) => void;
  onUserUpdate: (user: User) => void;
}

export function ProfileHeader({ user, postsCount, onBioUpdate, onUserUpdate }: ProfileHeaderProps) {
  const [isEditingBio, setIsEditingBio] = useState(false);
  const [bioText, setBioText] = useState(user.bio || '');
  const [friendsCount, setFriendsCount] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [showPhotoMenu, setShowPhotoMenu] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const photoMenuRef = useRef<HTMLDivElement>(null);

  // Close photo menu on outside click
  useEffect(() => {
    if (!showPhotoMenu) return;
    const handler = (e: MouseEvent) => {
      if (photoMenuRef.current && !photoMenuRef.current.contains(e.target as Node)) {
        setShowPhotoMenu(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [showPhotoMenu]);

  useEffect(() => {
    friendsService.getFriendsList()
      .then((friends) => setFriendsCount(friends.length))
      .catch(() => {});
  }, []);

  const handleSaveBio = async () => {
    try {
      await authService.updateProfile({ bio: bioText });
      onBioUpdate(bioText);
      setIsEditingBio(false);
      toast.success('Bio updated');
    } catch {
      toast.error('Failed to update bio');
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('profile_image', file);
      const updatedUser = await apiClient<User>('/auth/profile/', {
        method: 'PATCH',
        body: formData,
      });
      toast.success('Profile photo updated');
      onUserUpdate(updatedUser);
    } catch {
      toast.error('Failed to upload photo');
    } finally {
      setUploading(false);
    }
  };

  const handleRemovePhoto = async () => {
    setUploading(true);
    try {
      const updatedUser = await apiClient<User>('/auth/profile/', {
        method: 'PATCH',
        body: JSON.stringify({ profile_image: null }),
      });
      toast.success('Profile photo removed');
      onUserUpdate(updatedUser);
    } catch {
      toast.error('Failed to remove photo');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="flex flex-col md:flex-row gap-6">
      <div className="flex flex-col items-center gap-3">
        {/* Clickable avatar — shows menu on click */}
        <div className="relative" ref={photoMenuRef}>
          <button
            onClick={() => setShowPhotoMenu(!showPhotoMenu)}
            className="rounded-full ring-2 ring-transparent hover:ring-primary transition-all"
            disabled={uploading}
          >
            <UserAvatar user={user} size="xl" />
          </button>

          {/* Photo options menu */}
          {showPhotoMenu && (
            <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 bg-card border rounded-lg shadow-lg z-50 min-w-[160px] overflow-hidden">
              <button
                onClick={() => { setShowPhotoMenu(false); fileInputRef.current?.click(); }}
                className="w-full px-4 py-2.5 text-sm text-left hover:bg-muted transition-colors"
              >
                Change Photo
              </button>
              {user.profile_image && (
                <button
                  onClick={() => { setShowPhotoMenu(false); handleRemovePhoto(); }}
                  className="w-full px-4 py-2.5 text-sm text-left text-destructive hover:bg-muted transition-colors"
                >
                  Remove Photo
                </button>
              )}
            </div>
          )}
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handlePhotoUpload}
          className="hidden"
        />
      </div>

      <div className="flex-1 space-y-4">
        <div>
          <h2>
            {user.first_name} {user.last_name}
          </h2>
          {user.email && (
            <p className="text-sm text-muted-foreground mt-1">{user.email}</p>
          )}
          <p className="text-sm text-muted-foreground">{user.cell_number}</p>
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
              <div className="flex items-center gap-2">
                <EmojiPicker onEmojiSelect={(emoji) => setBioText(prev => prev + emoji)} />
                <div className="flex-1" />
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
            <span className="font-medium">{friendsCount}</span>{' '}
            <span className="text-muted-foreground">Friends</span>
          </div>
        </div>
      </div>
    </div>
  );
}
