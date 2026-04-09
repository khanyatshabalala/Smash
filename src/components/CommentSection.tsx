import { useState } from 'react';
import { Image, Mic, User, Smile } from 'lucide-react';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { Avatar, AvatarFallback } from './ui/avatar';
import { ShareModal } from './ShareModal';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { toast } from 'sonner';
import type { Comment } from '../types';

interface CommentSectionProps {
  postId: string;
  comments: Comment[];
}

interface CommentItemProps {
  comment: Comment;
  isReply?: boolean;
}

const emojiOptions = ['❤️', '😂', '😮', '👏', '🔥', '💯'];

function CommentItem({ comment, isReply = false }: CommentItemProps) {
  const [isLiked, setIsLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(comment.likes.length);
  const [showReply, setShowReply] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showEmojiReactions, setShowEmojiReactions] = useState(false);
  const [selectedReaction, setSelectedReaction] = useState<string | null>(null);

  const handleLike = () => {
    setIsLiked(!isLiked);
    setLikesCount(isLiked ? likesCount - 1 : likesCount + 1);
  };

  const handleEmojiReaction = (emoji: string) => {
    setSelectedReaction(selectedReaction === emoji ? null : emoji);
    setShowEmojiReactions(false);
    toast.success(`Reacted with ${emoji}`);
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);

    if (hours > 0) return `${hours}h ago`;
    if (minutes > 0) return `${minutes}m ago`;
    return 'Just now';
  };

  return (
    <>
      <div className={`space-y-2 ${isReply ? 'ml-8' : ''}`}>
        <div className="flex gap-2">
          <Avatar className="h-8 w-8">
            <AvatarFallback>
              <User className="h-3 w-3" />
            </AvatarFallback>
          </Avatar>
          
          <div className="flex-1 space-y-1">
            <div className="bg-muted rounded-lg p-3 relative group">
              <h5 className="text-sm font-medium">
                {comment.user.name} {comment.user.surname}
              </h5>
              
              {comment.content && (
                <p className="text-sm mt-1">{comment.content}</p>
              )}
              
              {comment.mediaUrl && (
                <div className="mt-2 rounded overflow-hidden">
                  {comment.type === 'video' ? (
                    <div className="relative bg-muted aspect-video max-w-xs">
                      <ImageWithFallback
                        src={comment.mediaUrl}
                        alt="Comment video"
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                        <div className="bg-white/90 rounded-full p-2">
                          <div className="w-0 h-0 border-l-6 border-t-4 border-b-4 border-l-primary border-t-transparent border-b-transparent ml-0.5" />
                        </div>
                      </div>
                    </div>
                  ) : comment.type === 'image' ? (
                    <ImageWithFallback
                      src={comment.mediaUrl}
                      alt="Comment image"
                      className="max-w-xs rounded"
                    />
                  ) : comment.type === 'voice' ? (
                    <div className="flex items-center gap-2 p-3 bg-background rounded max-w-xs">
                      <Mic className="h-4 w-4 text-primary" />
                      <div className="h-1 flex-1 bg-primary/20 rounded-full">
                        <div className="h-full w-1/3 bg-primary rounded-full" />
                      </div>
                      <span className="text-xs">0:15</span>
                    </div>
                  ) : null}
                </div>
              )}
              
              {comment.caption && (
                <p className="text-sm mt-2">{comment.caption}</p>
              )}

              {/* Emoji reaction display */}
              {selectedReaction && (
                <div className="absolute -bottom-2 right-2 bg-background border rounded-full px-2 py-0.5 text-xs shadow-sm">
                  {selectedReaction}
                </div>
              )}

              {/* Quick emoji reactions on hover */}
              <div className={`absolute -top-8 right-0 bg-background border rounded-full px-2 py-1 shadow-lg ${showEmojiReactions ? 'flex' : 'hidden'} gap-1`}>
                {emojiOptions.map((emoji) => (
                  <button
                    key={emoji}
                    onClick={() => handleEmojiReaction(emoji)}
                    className="hover:scale-125 transition-transform text-sm"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>
            
            <div className="flex items-center gap-4 text-xs text-muted-foreground px-3">
              <span>{formatTimestamp(comment.timestamp)}</span>
              <button
                onClick={handleLike}
                className={`hover:text-foreground transition-colors ${isLiked ? 'text-destructive' : ''}`}
              >
                {isLiked ? 'Unlike' : 'Like'} {likesCount > 0 && `(${likesCount})`}
              </button>
              {!isReply && (
                <button
                  onClick={() => setShowReply(!showReply)}
                  className="hover:text-foreground transition-colors"
                >
                  Reply
                </button>
              )}
              <button
                onClick={() => setShowEmojiReactions(!showEmojiReactions)}
                className="hover:text-foreground transition-colors"
              >
                React
              </button>
              <button
                onClick={() => setShowShareModal(true)}
                className="hover:text-foreground transition-colors"
              >
                Share as post
              </button>
            </div>
          </div>
        </div>

        {/* Reply input */}
        {showReply && !isReply && (
          <div className="ml-8">
            <CommentInput postId={comment.postId} isReply onSubmit={() => setShowReply(false)} />
          </div>
        )}

        {/* Replies */}
        {comment.replies && comment.replies.length > 0 && (
          <div className="space-y-3 mt-3">
            {comment.replies.map((reply) => (
              <CommentItem key={reply.id} comment={reply} isReply />
            ))}
          </div>
        )}
      </div>

      <ShareModal
        isOpen={showShareModal}
        onClose={() => setShowShareModal(false)}
        comment={comment}
      />
    </>
  );
}

interface CommentInputProps {
  postId: string;
  isReply?: boolean;
  onSubmit?: () => void;
}

function CommentInput({ postId: _postId, isReply = false, onSubmit }: CommentInputProps) {
  const [content, setContent] = useState('');
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [isRecordingVoice, setIsRecordingVoice] = useState(false);

  const handleSubmit = () => {
    if (!content.trim() && !mediaFile && !isRecordingVoice) {
      toast.error('Please write a comment or add media');
      return;
    }

    toast.success(isReply ? 'Reply posted!' : 'Comment posted!');
    setContent('');
    setMediaFile(null);
    onSubmit?.();
  };

  const handleVoiceRecord = () => {
    setIsRecordingVoice(!isRecordingVoice);
    if (!isRecordingVoice) {
      toast.info('Recording voice note...');
    } else {
      toast.success('Voice note recorded!');
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <Avatar className="h-8 w-8">
          <AvatarFallback>
            <User className="h-3 w-3" />
          </AvatarFallback>
        </Avatar>

        <div className="flex-1 space-y-2">
          <Textarea
            placeholder={isReply ? 'Write a reply...' : 'Write a comment...'}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="min-h-[80px] resize-none"
          />
          
          {mediaFile && (
            <div className="flex items-center gap-2 p-2 bg-muted rounded">
              <p className="text-sm flex-1 truncate">{mediaFile.name}</p>
              <button
                onClick={() => setMediaFile(null)}
                className="text-destructive hover:text-destructive/80"
              >
                Remove
              </button>
            </div>
          )}

          {isRecordingVoice && (
            <div className="flex items-center gap-2 p-3 bg-muted rounded">
              <Mic className="h-4 w-4 text-destructive animate-pulse" />
              <span className="text-sm">Recording...</span>
            </div>
          )}

          <div className="flex items-center justify-between">
            <div className="flex gap-1">
              <Button variant="ghost" size="icon" title="Add emoji">
                <Smile className="h-4 w-4" />
              </Button>
              
              <label>
                <Button variant="ghost" size="icon" title="Add image" type="button" asChild>
                  <span>
                    <Image className="h-4 w-4" />
                  </span>
                </Button>
                <input
                  type="file"
                  accept="image/*,video/*"
                  onChange={(e) => setMediaFile(e.target.files?.[0] || null)}
                  className="hidden"
                />
              </label>

              <Button 
                variant="ghost" 
                size="icon" 
                title={isRecordingVoice ? 'Stop recording' : 'Record voice note'}
                onClick={handleVoiceRecord}
              >
                <Mic className={`h-4 w-4 ${isRecordingVoice ? 'text-destructive' : ''}`} />
              </Button>
            </div>
            
            <Button size="sm" onClick={handleSubmit}>
              {isReply ? 'Reply' : 'Comment'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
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
