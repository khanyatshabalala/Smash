import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { PostHeader } from './PostHeader';
import { PostContent } from './PostContent';
import { PostStats } from './PostStats';
import { PostActions } from './PostActions';
import { CommentSection } from './CommentSection';
import { ShareModal } from './ShareModal';
import type { Post } from '@/types';

interface PostCardProps {
  post: Post;
  isOwner?: boolean;
}

export function PostCard({ post, isOwner = false }: PostCardProps) {
  const [isLiked, setIsLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(post.likes.length);
  const [showComments, setShowComments] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);

  const handleLike = () => {
    setIsLiked(!isLiked);
    setLikesCount(isLiked ? likesCount - 1 : likesCount + 1);
  };

  return (
    <>
      <Card className="w-full overflow-hidden">
        <CardContent className="p-4 space-y-4">
          <PostHeader post={post} isOwner={isOwner} />
          <PostContent post={post} />
          <PostStats
            likesCount={likesCount}
            commentsCount={post.comments.length}
            sharesCount={post.shares}
          />
          <PostActions
            isLiked={isLiked}
            onLike={handleLike}
            onComment={() => setShowComments(!showComments)}
            onShare={() => setShowShareModal(true)}
          />

          {showComments && (
            <div className="pt-4 border-t">
              <CommentSection postId={post.id} comments={post.comments} />
            </div>
          )}
        </CardContent>
      </Card>

      <ShareModal
        isOpen={showShareModal}
        onClose={() => setShowShareModal(false)}
        post={post}
      />
    </>
  );
}
