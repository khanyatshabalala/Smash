import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { UserAvatar } from '@/components/common/UserAvatar';
import type { DiscoverProfile } from '@/types';

interface ProfileCardProps {
  profile: DiscoverProfile;
}

export function ProfileCard({ profile }: ProfileCardProps) {
  return (
    <Card className="overflow-hidden">
      <CardContent className="p-0">
        <div className="relative aspect-[4/5] lg:aspect-video bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center touch-pan-y">
          <UserAvatar user={profile.user} size="xl" />
        </div>
        
        <div className="p-4 lg:p-6 space-y-3 lg:space-y-4">
          <div>
            <h2 className="text-xl lg:text-2xl">
              {profile.user.name} {profile.user.surname}
            </h2>
            {profile.user.bio && (
              <p className="text-muted-foreground mt-1">{profile.user.bio}</p>
            )}
          </div>

          {profile.distance && (
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <span>📍 {profile.distance}</span>
              {profile.mutualFriends && profile.mutualFriends > 0 && (
                <span>👥 {profile.mutualFriends} mutual friends</span>
              )}
            </div>
          )}

          {profile.interests && profile.interests.length > 0 && (
            <div className="flex gap-2 flex-wrap">
              {profile.interests.map((interest) => (
                <Badge key={interest} variant="secondary">
                  {interest}
                </Badge>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
