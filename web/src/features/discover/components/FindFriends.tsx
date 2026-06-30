import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { FriendCard } from './FriendCard';
import { mockUsers } from '@/lib/mockData';
import { toast } from 'sonner';
import type { FriendStatus } from '@/types';

export function FindFriends() {
  const [friendsList, setFriendsList] = useState<{ user: typeof mockUsers[0]; status: FriendStatus }[]>(
    mockUsers.map((user, i) => ({
      user,
      status: (i === 0 ? 'friends' : i === 1 ? 'requested' : i === 2 ? 'incoming' : 'none') as FriendStatus
    }))
  );
  const [searchQuery, setSearchQuery] = useState('');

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

  const filteredFriends = friendsList.filter((item) =>
    `${item.user.name} ${item.user.surname}`.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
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
            <FriendCard
              key={user.id}
              user={user}
              status={status}
              onAction={handleFriendAction}
            />
          ))
        )}
      </div>
    </div>
  );
}
