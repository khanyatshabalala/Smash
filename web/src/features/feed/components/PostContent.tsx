import { ImageWithFallback } from '@/components/common/ImageWithFallback';
import type { Post } from '@/types';

interface PostContentProps {
  post: Post;
}

export function PostContent({ post }: PostContentProps) {
  return (
    <div className="space-y-3">
      {post.content && (
        <p className="whitespace-pre-wrap break-words">{post.content}</p>
      )}
      
      {post.mediaUrl && (
        <div className="rounded-lg overflow-hidden w-full">
          {post.type.includes('video') ? (
            <div className="relative bg-muted aspect-video flex items-center justify-center w-full">
              <ImageWithFallback
                src={post.mediaUrl}
                alt="Video thumbnail"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                <div className="bg-white/90 rounded-full p-3">
                  <div className="w-0 h-0 border-l-8 border-t-4 border-b-4 border-l-primary border-t-transparent border-b-transparent ml-1" />
                </div>
              </div>
            </div>
          ) : (
            <ImageWithFallback
              src={post.mediaUrl}
              alt="Post media"
              className="w-full max-h-[500px] object-cover"
            />
          )}
        </div>
      )}
      
      {post.caption && (
        <p className="text-sm break-words">{post.caption}</p>
      )}
    </div>
  );
}
