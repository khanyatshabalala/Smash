import { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { FriendCard } from './FriendCard';
import * as friendsService from '@/services/friends.service';
import { toast } from 'sonner';
import type { FriendStatus } from '@/types';

interface FriendItem {
  user: {
    id: string;
    first_name: string;
    last_name: string;
    bio?: string;
    profile_image?: string;
  };
  status: FriendStatus;
  requestId?: number;
}

export function FindFriends() {
  const [friendsList, setFriendsList] = useState<FriendItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      friendsService.getSuggestions(),
      friendsService.getFriendRequests(),
    ])
      .then(([suggestionsRaw, requestsRaw]) => {
        // Normalize both responses — handle array or paginated {results:[]}
        const toArray = (data: unknown) => {
          if (Array.isArray(data)) return data;
          if (data && typeof data === 'object' && 'results' in data) return (data as { results: unknown[] }).results ?? [];
          return [];
        };

        const suggestions = toArray(suggestionsRaw) as typeof suggestionsRaw;
        const requests = toArray(requestsRaw) as typeof requestsRaw;

        const items: FriendItem[] = suggestions.map((s) => {
          // Check if there's an outgoing or incoming request for this user
          const outgoing = requests.find(
            (r) => r.to_user.id === s.id && r.status === 'pending'
          );
          const incoming = requests.find(
            (r) => r.from_user.id === s.id && r.status === 'pending'
          );

          let status: FriendStatus = 'none';
          let requestId: number | undefined;
          if (outgoing) {
            status = 'requested';
            requestId = outgoing.id;
          } else if (incoming) {
            status = 'incoming';
            requestId = incoming.id;
          }

          return {
            user: {
              id: String(s.id),
              first_name: s.first_name,
              last_name: s.last_name,
              bio: s.bio,
              profile_image: s.profile_image || undefined,
            },
            status,
            requestId,
          };
        });
        setFriendsList(items);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleFriendAction = (userId: string, action: 'request' | 'accept' | 'remove' | 'unsend') => {
    const item = friendsList.find((i) => i.user.id === userId);
    if (!item) return;

    switch (action) {
      case 'request':
        friendsService.sendFriendRequest(Number(userId))
          .then((res) => {
            toast.success(`Friend request sent to ${item.user.first_name}`);
            setFriendsList((prev) =>
              prev.map((i) =>
                i.user.id === userId ? { ...i, status: 'requested', requestId: res.id } : i
              )
            );
          })
          .catch(console.error);
        break;
      case 'unsend':
        if (item.requestId) {
          friendsService.cancelFriendRequest(item.requestId)
            .then(() => {
              toast.success('Friend request cancelled');
              setFriendsList((prev) =>
                prev.map((i) =>
                  i.user.id === userId ? { ...i, status: 'none', requestId: undefined } : i
                )
              );
            })
            .catch(console.error);
        }
        break;
      case 'accept':
        if (item.requestId) {
          friendsService.acceptFriendRequest(item.requestId)
            .then(() => {
              toast.success(`You are now friends with ${item.user.first_name}`);
              setFriendsList((prev) =>
                prev.map((i) =>
                  i.user.id === userId ? { ...i, status: 'friends', requestId: undefined } : i
                )
              );
            })
            .catch(console.error);
        }
        break;
      case 'remove':
        friendsService.removeFriend(Number(userId))
          .then(() => {
            toast.success('Friend removed');
            setFriendsList((prev) =>
              prev.map((i) =>
                i.user.id === userId ? { ...i, status: 'none', requestId: undefined } : i
              )
            );
          })
          .catch(console.error);
        break;
    }
  };

  const filteredFriends = friendsList.filter((item) =>
    `${item.user.first_name} ${item.user.last_name}`.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return <div className="p-8 text-center text-muted-foreground">Loading...</div>;
  }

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
