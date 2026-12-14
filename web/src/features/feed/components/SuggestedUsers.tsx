import { useState, useEffect } from 'react';
import { UserPlus } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { UserAvatar } from '@/components/common/UserAvatar';
import { apiClient } from '@/services/api';

interface SuggestedUser {
  id: number;
  username: string;
  first_name: string;
  last_name: string;
  profile_image: string | null;
  bio: string;
}

export function SuggestedUsers() {
  const [users, setUsers] = useState<SuggestedUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiClient<SuggestedUser[]>('/posts/suggested-users/')
      .then((data) => setUsers(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading || users.length === 0) return null;

  return (
    <Card>
      <CardContent className="p-6 space-y-4">
        <h3>Suggested for you</h3>
        <div className="space-y-4">
          {users.slice(0, 5).map((user) => (
            <div key={user.id} className="flex items-center gap-3">
              <UserAvatar
                user={{ id: user.id, first_name: user.first_name, last_name: user.last_name, profile_image: user.profile_image }}
                size="lg"
                className="flex-shrink-0"
              />
              <div className="flex-1 min-w-0">
                <h5 className="truncate">
                  {user.first_name} {user.last_name}
                </h5>
                <p className="text-sm text-muted-foreground truncate">
                  {user.bio}
                </p>
              </div>
              <Button size="sm" variant="outline" className="flex-shrink-0">
                <UserPlus className="h-4 w-4 sm:mr-2" />
                <span className="hidden sm:inline">Follow</span>
              </Button>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
