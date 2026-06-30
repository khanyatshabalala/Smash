import { Heart, MessageCircle, Share2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface PostActionsProps {
  isLiked: boolean;
  onLike: () => void;
  onComment: () => void;
  onShare: () => void;
}

export function PostActions({ isLiked, onLike, onComment, onShare }: PostActionsProps) {
  return (
    <div className="flex items-center gap-2 pt-2 border-t">
      <Button
        variant="ghost"
        className={`flex-1 ${isLiked ? 'text-destructive hover:text-destructive' : ''}`}
        onClick={onLike}
      >
        <Heart className={`h-5 w-5 mr-2 ${isLiked ? 'fill-current' : ''}`} />
        {isLiked ? 'Unlike' : 'Like'}
      </Button>
      
      <Button
        variant="ghost"
        className="flex-1"
        onClick={onComment}
      >
        <MessageCircle className="h-5 w-5 mr-2" />
        Comment
      </Button>
      
      <Button
        variant="ghost"
        className="flex-1"
        onClick={onShare}
      >
        <Share2 className="h-5 w-5 mr-2" />
        Share
      </Button>
    </div>
  );
}
