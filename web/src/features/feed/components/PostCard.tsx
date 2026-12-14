import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { PostHeader } from './PostHeader';
import { PostContent } from './PostContent';
import { PostActions } from './PostActions';
import { CommentSection } from './CommentSection';
import { ShareModal } from './ShareModal';
import * as postsService from '@/services/posts.service';
import type { PostResponse } from '@/services/posts.service';

interface PostCardProps {
  post: PostResponse;
  isOwner?: boolean;
}

export function PostCard({ post, isOwner = false }: PostCardProps) {
  const [isLiked, setIsLiked] = useState(post.user_has_liked);
  const [likesCount, setLikesCount] = useState(post.likes_count);
  const [showComments, setShowComments] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);

  const handleLike = async () => {
    try {
      if (isLiked) {
        await postsService.unlikePost(post.id);
        setIsLiked(false);
        setLikesCount(prev => prev - 1);
      } else {
        await postsService.likePost(post.id);
        setIsLiked(true);
        setLikesCount(prev => prev + 1);
      }
    } catch {
      // Revert on error
    }
  };

  return (
    <>
      <Card className="w-full overflow-hidden">
        <CardContent className="p-4 space-y-4">
          <PostHeader post={post} isOwner={isOwner} />
          <PostContent post={post} />
          <PostActions
            isLiked={isLiked}
            likesCount={likesCount}
            commentsCount={post.comments_count}
            sharesCount={post.shares_count}
            onLike={handleLike}
            onComment={() => setShowComments(!showComments)}
            onShare={() => setShowShareModal(true)}
          />

          {showComments && (
            <div className="pt-4 border-t">
              <CommentSection postId={post.id} />
            </div>
          )}
        </CardContent>
      </Card>

      <ShareModal
        isOpen={showShareModal}
        onClose={() => setShowShareModal(false)}
        postId={post.id}
        onShared={() => {
          // Increment share count locally
          setShowShareModal(false);
        }}
      />
    </>
  );
}
