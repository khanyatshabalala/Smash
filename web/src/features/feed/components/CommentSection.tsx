import { CommentItem } from './CommentItem';
import { CommentInput } from './CommentInput';
import type { Comment } from '@/types';

interface CommentSectionProps {
  postId: string;
  comments: Comment[];
}

export function CommentSection({ postId, comments }: CommentSectionProps) {
  return (
    <div className="space-y-4">
      {comments.length > 0 && (
        <div className="space-y-4 mb-4">
          {comments.map((comment) => (
            <CommentItem key={comment.id} comment={comment} />
          ))}
        </div>
      )}
      
      <CommentInput postId={postId} />
    </div>
  );
}
