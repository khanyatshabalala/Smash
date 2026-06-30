import { UserPlus } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { UserAvatar } from '@/components/common/UserAvatar';
import { mockUsers } from '@/lib/mockData';

export function SuggestedUsers() {
  return (
    <Card>
      <CardContent className="p-6 space-y-4">
        <h3>Suggested for you</h3>
        <div className="space-y-4">
          {mockUsers.slice(0, 5).map((user) => (
            <div key={user.id} className="flex items-center gap-3">
              <UserAvatar user={user} size="lg" className="flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <h5 className="truncate">
                  {user.name} {user.surname}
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
