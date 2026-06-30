import { Card, CardContent } from '@/components/ui/card';
import { ImageWithFallback } from '@/components/common/ImageWithFallback';
import type { Post } from '@/types';

interface ProfileMediaProps {
  mediaPosts: Post[];
}

export function ProfileMedia({ mediaPosts }: ProfileMediaProps) {
  if (mediaPosts.length === 0) {
    return (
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
    );
  }

  return (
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
  );
}
