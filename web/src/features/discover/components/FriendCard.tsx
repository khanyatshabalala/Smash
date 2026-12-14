import { UserPlus, UserCheck, UserMinus } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { UserAvatar } from '@/components/common/UserAvatar';
import type { FriendStatus } from '@/types';

interface FriendUser {
  id: string | number;
  first_name: string;
  last_name: string;
  bio?: string;
  profile_image?: string | null;
}

interface FriendCardProps {
  user: FriendUser;
  status: FriendStatus;
  onAction: (userId: string, action: 'request' | 'accept' | 'remove' | 'unsend') => void;
}

export function FriendCard({ user, status, onAction }: FriendCardProps) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex gap-3">
          <UserAvatar user={user} size="lg" className="flex-shrink-0" />
          
          <div className="flex-1 min-w-0">
            <h4 className="truncate">
              {user.first_name} {user.last_name}
            </h4>
            <p className="text-sm text-muted-foreground truncate">
              {user.bio || 'No bio'}
            </p>
            
            <div className="mt-3 flex flex-wrap gap-2">
              {status === 'none' && (
                <Button
                  size="sm"
                  onClick={() => onAction(String(user.id), 'request')}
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
                    onClick={() => onAction(String(user.id), 'unsend')}
                  >
                    Cancel Request
                  </Button>
                </div>
              )}
              {status === 'incoming' && (
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={() => onAction(String(user.id), 'accept')}
                  >
                    Accept
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => onAction(String(user.id), 'remove')}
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
                    onClick={() => onAction(String(user.id), 'remove')}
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
  );
}
