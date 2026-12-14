import { Heart, MessageCircle, Share2 } from 'lucide-react';

interface PostActionsProps {
  isLiked: boolean;
  likesCount: number;
  commentsCount: number;
  sharesCount: number;
  onLike: () => void;
  onComment: () => void;
  onShare: () => void;
}

export function PostActions({
  isLiked,
  likesCount,
  commentsCount,
  sharesCount,
  onLike,
  onComment,
  onShare,
}: PostActionsProps) {
  return (
    <div className="flex items-center gap-5 pt-3 border-t">
      {/* Like */}
      <button
        onClick={onLike}
        className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors"
        aria-label={isLiked ? 'Unlike' : 'Like'}
      >
        <Heart
          className={`h-5 w-5 transition-colors ${isLiked ? 'fill-destructive text-destructive' : ''}`}
        />
        {likesCount > 0 && <span className="text-sm">{likesCount}</span>}
      </button>

      {/* Comment */}
      <button
        onClick={onComment}
        className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors"
        aria-label="Comment"
      >
        <MessageCircle className="h-5 w-5" />
        {commentsCount > 0 && <span className="text-sm">{commentsCount}</span>}
      </button>

      {/* Share */}
      <button
        onClick={onShare}
        className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors"
        aria-label="Share"
      >
        <Share2 className="h-5 w-5" />
        {sharesCount > 0 && <span className="text-sm">{sharesCount}</span>}
      </button>
    </div>
  );
}
