import { ImageWithFallback } from '@/components/common/ImageWithFallback';
import { UserAvatar } from '@/components/common/UserAvatar';
import { formatTimestamp } from '@/lib/utils';
import type { PostResponse, CommentResponse } from '@/services/posts.service';

interface PostContentProps {
  post: PostResponse;
}

function EmbeddedComment({ comment }: { comment: CommentResponse }) {
  const MEDIA_BASE = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:8000';
  const mediaUrl = comment.media
    ? comment.media.startsWith('http') ? comment.media : `${MEDIA_BASE}${comment.media}`
    : null;

  return (
    <div className="border rounded-lg overflow-hidden bg-muted/30">
      {/* Shared comment label */}
      <div className="px-3 pt-2 pb-1">
        <span className="text-[10px] text-muted-foreground/60 uppercase tracking-wide">Shared Comment</span>
      </div>

      {/* Comment content */}
      <div className="px-3 pb-3 space-y-2">
        <div className="flex items-center gap-2">
          <UserAvatar user={comment.user as never} size="sm" />
          <div>
            <p className="text-sm font-medium">
              {comment.user.first_name} {comment.user.last_name}
            </p>
            <p className="text-xs text-muted-foreground">{formatTimestamp(comment.created_at)}</p>
          </div>
        </div>
        {comment.content && (
          <p className="text-sm break-words">{comment.content}</p>
        )}
        {mediaUrl && comment.type === 'image' && (
          <ImageWithFallback src={mediaUrl} alt="Comment image" className="max-w-xs rounded" />
        )}
      </div>

      {/* Original post */}
      {comment.original_post && (
        <div className="border-t bg-muted/20">
          <div className="px-3 pt-2 pb-1">
            <span className="text-[10px] text-muted-foreground/60 uppercase tracking-wide">Original Post</span>
          </div>
          <div className="px-3 pb-3 space-y-2">
            <div className="flex items-center gap-2">
              <UserAvatar user={comment.original_post.user as never} size="sm" />
              <div>
                <p className="text-sm font-medium">
                  {comment.original_post.user.first_name} {comment.original_post.user.last_name}
                </p>
                <p className="text-xs text-muted-foreground">{formatTimestamp(comment.original_post.created_at)}</p>
              </div>
            </div>
            {comment.original_post.content && (
              <p className="text-sm text-muted-foreground break-words line-clamp-3">
                {comment.original_post.content}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function PostContent({ post }: PostContentProps) {
  const MEDIA_BASE = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:8000';

  const getMediaUrl = (url: string | null) => {
    if (!url) return null;
    return url.startsWith('http') ? url : `${MEDIA_BASE}${url}`;
  };

  const mediaUrl = getMediaUrl(post.media);

  return (
    <div className="space-y-3">
      {/* Optional caption / content */}
      {post.content && (
        <p className="whitespace-pre-wrap break-words">{post.content}</p>
      )}

      {/* Embedded shared comment */}
      {post.shared_comment && (
        <EmbeddedComment comment={post.shared_comment} />
      )}

      {/* Post media */}
      {mediaUrl && (
        <div className="rounded-lg overflow-hidden w-full">
          {post.type.includes('video') ? (
            <div className="relative bg-muted aspect-video flex items-center justify-center w-full">
              <ImageWithFallback
                src={mediaUrl}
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
              src={mediaUrl}
              alt="Post media"
              className="w-full max-h-[500px] object-cover"
            />
          )}
        </div>
      )}

      {post.caption && !post.shared_comment && (
        <p className="text-sm break-words">{post.caption}</p>
      )}
    </div>
  );
}
