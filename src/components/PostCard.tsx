import { useState } from 'react';
import { Heart, MessageCircle, Share2, MoreVertical, User, Pin, Edit, Trash } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { Avatar, AvatarFallback } from './ui/avatar';
import { Badge } from './ui/badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from './ui/dropdown-menu';
import { CommentSection } from './CommentSection';
import { ShareModal } from './ShareModal';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { toast } from 'sonner';
import type { Post } from '../types';

interface PostCardProps {
  post: Post;
  isOwner?: boolean;
  onLike?: (postId: string) => void;
  onComment?: (postId: string, comment: string) => void;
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

  const handlePin = () => {
    toast.success(post.isPinned ? 'Post unpinned' : 'Post pinned to profile');
  };

  const handleEdit = () => {
    toast.info('Edit functionality coming soon');
  };

  const handleDelete = () => {
    toast.success('Post deleted');
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    if (minutes > 0) return `${minutes}m ago`;
    return 'Just now';
  };

  return (
    <>
      <Card className="w-full overflow-hidden">
        <CardContent className="p-4 space-y-4">
          {/* Header */}
          <div className="flex items-start justify-between gap-2">
            <div className="flex gap-3 min-w-0 flex-1">
              <Avatar className="flex-shrink-0">
                <AvatarFallback>
                  <User className="h-4 w-4" />
                </AvatarFallback>
              </Avatar>
              
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h4 className="font-medium truncate">{post.user.name} {post.user.surname}</h4>
                  {post.isPinned && (
                    <Pin className="h-3 w-3 text-primary flex-shrink-0" />
                  )}
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span>{formatTimestamp(post.timestamp)}</span>
                  <span>•</span>
                  <Badge variant="secondary" className="text-xs">
                    {post.privacy}
                  </Badge>
                </div>
              </div>
            </div>

            {isOwner && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="flex-shrink-0">
                    <MoreVertical className="h-5 w-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={handlePin}>
                    <Pin className="h-4 w-4 mr-2" />
                    {post.isPinned ? 'Unpin' : 'Pin to profile'}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleEdit}>
                    <Edit className="h-4 w-4 mr-2" />
                    Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleDelete} className="text-destructive">
                    <Trash className="h-4 w-4 mr-2" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>

          {/* Content */}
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

          {/* Engagement stats */}
          <div className="flex items-center gap-4 text-sm text-muted-foreground pt-2 border-t">
            <span>{likesCount} {likesCount === 1 ? 'like' : 'likes'}</span>
            <span>{post.comments.length} {post.comments.length === 1 ? 'comment' : 'comments'}</span>
            <span>{post.shares} {post.shares === 1 ? 'share' : 'shares'}</span>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 pt-2 border-t">
            <Button
              variant="ghost"
              className={`flex-1 ${isLiked ? 'text-destructive hover:text-destructive' : ''}`}
              onClick={handleLike}
            >
              <Heart className={`h-5 w-5 mr-2 ${isLiked ? 'fill-current' : ''}`} />
              {isLiked ? 'Unlike' : 'Like'}
            </Button>
            
            <Button
              variant="ghost"
              className="flex-1"
              onClick={() => setShowComments(!showComments)}
            >
              <MessageCircle className="h-5 w-5 mr-2" />
              Comment
            </Button>
            
            <Button
              variant="ghost"
              className="flex-1"
              onClick={() => setShowShareModal(true)}
            >
              <Share2 className="h-5 w-5 mr-2" />
              Share
            </Button>
          </div>

          {/* Comments */}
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
