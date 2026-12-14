import { useState, useEffect, useCallback } from 'react';
import { CommentItem } from './CommentItem';
import { CommentInput } from './CommentInput';
import * as postsService from '@/services/posts.service';
import type { CommentResponse } from '@/services/posts.service';

interface CommentSectionProps {
  postId: number;
}

export function CommentSection({ postId }: CommentSectionProps) {
  const [comments, setComments] = useState<CommentResponse[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchComments = useCallback(() => {
    setLoading(true);
    postsService.getComments(postId)
      .then((data) => {
        // Handle both plain array and paginated response
        const list = Array.isArray(data) ? data : (data as { results: CommentResponse[] }).results ?? [];
        setComments(list);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [postId]);

  useEffect(() => {
    fetchComments();
  }, [fetchComments]);

  return (
    <div className="space-y-4">
      {loading ? (
        <p className="text-sm text-muted-foreground">Loading comments...</p>
      ) : comments.length > 0 ? (
        <div className="space-y-4 mb-4">
          {comments.map((comment) => (
            <CommentItem key={comment.id} comment={comment as never} />
          ))}
        </div>
      ) : null}

      <CommentInput postId={postId} onSubmit={fetchComments} />
    </div>
  );
}
