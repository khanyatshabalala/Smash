import { useState, useCallback } from 'react';
import { Mic, Play, Pause, Heart, CornerDownRight, Share2 } from 'lucide-react';
import { useRef } from 'react';
import { UserAvatar } from '@/components/common/UserAvatar';
import { ImageWithFallback } from '@/components/common/ImageWithFallback';
import { ShareModal } from './ShareModal';
import { CommentInput } from './CommentInput';
import { formatTimestamp } from '@/lib/utils';
import * as postsService from '@/services/posts.service';
import type { CommentResponse } from '@/services/posts.service';
import type { Comment } from '@/types';

interface CommentItemProps {
  comment: Comment | CommentResponse;
  isReply?: boolean;
}

function VoicePlayer({ src }: { src: string }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);

  const MEDIA_BASE = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:8000';
  const fullSrc = src.startsWith('http') ? src : `${MEDIA_BASE}${src}`;

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) { audioRef.current.pause(); setIsPlaying(false); }
    else { audioRef.current.play(); setIsPlaying(true); }
  };

  const fmt = (s: number) => `${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;

  return (
    <div className="flex items-center gap-3 p-3 bg-background rounded-lg max-w-xs border">
      <button onClick={togglePlay} className="h-8 w-8 flex items-center justify-center rounded-full bg-primary text-primary-foreground flex-shrink-0">
        {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 ml-0.5" />}
      </button>
      <div className="flex-1 min-w-0">
        <div className="h-1.5 bg-primary/20 rounded-full overflow-hidden">
          <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${progress}%` }} />
        </div>
        <div className="flex justify-between mt-1">
          <span className="text-xs text-muted-foreground">{fmt(duration * progress / 100)}</span>
          <span className="text-xs text-muted-foreground">{fmt(duration)}</span>
        </div>
      </div>
      <audio ref={audioRef} src={fullSrc}
        onLoadedMetadata={() => audioRef.current && setDuration(audioRef.current.duration)}
        onTimeUpdate={() => audioRef.current && duration > 0 && setProgress((audioRef.current.currentTime / duration) * 100)}
        onEnded={() => { setIsPlaying(false); setProgress(0); }}
      />
    </div>
  );
}

export function CommentItem({ comment, isReply = false }: CommentItemProps) {
  const c = comment as CommentResponse & Comment;
  const [likesCount, setLikesCount] = useState(c.likes_count ?? 0);
  const [isLiked, setIsLiked] = useState(c.user_has_liked ?? false);
  const [showReply, setShowReply] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [replies, setReplies] = useState<(Comment | CommentResponse)[]>(c.replies ?? []);

  const handleLike = async () => {
    try {
      if (isLiked) {
        setIsLiked(false);
        setLikesCount(prev => prev - 1);
      } else {
        setIsLiked(true);
        setLikesCount(prev => prev + 1);
      }
    } catch { /* ignore */ }
  };

  const handleReplySubmitted = useCallback(() => {
    // Re-fetch replies for this comment
    postsService.getComments(typeof c.post === 'number' ? c.post : Number(c.post))
      .then((allComments) => {
        const list = Array.isArray(allComments) ? allComments : (allComments as { results: CommentResponse[] }).results ?? [];
        const thisComment = list.find((cm) => cm.id === c.id);
        if (thisComment?.replies) {
          setReplies(thisComment.replies as (Comment | CommentResponse)[]);
        }
      })
      .catch(console.error);
    setShowReply(false);
  }, [c.id, c.post]);

  const mediaUrl = (c as CommentResponse).media ?? (c as Comment).media;
  const user = c.user;

  return (
    <>
      <div className={`space-y-2 ${isReply ? 'ml-8 border-l-2 border-muted pl-3' : ''}`}>
        <div className="flex gap-2">
          <UserAvatar user={user as never} size="sm" />

          <div className="flex-1 space-y-1">
            <div className="bg-muted rounded-lg p-3 relative">
              <h5 className="text-sm font-medium">
                {(user as { first_name: string }).first_name} {(user as { last_name: string }).last_name}
              </h5>

              {c.content && <p className="text-sm mt-1">{c.content}</p>}

              {mediaUrl && (
                <div className="mt-2">
                  {c.type === 'voice' ? (
                    <VoicePlayer src={mediaUrl} />
                  ) : c.type === 'video' ? (
                    <div className="relative bg-muted aspect-video max-w-xs rounded overflow-hidden">
                      <ImageWithFallback src={mediaUrl} alt="video" className="w-full h-full object-cover" />
                    </div>
                  ) : c.type === 'image' ? (
                    <ImageWithFallback src={mediaUrl} alt="image" className="max-w-xs rounded" />
                  ) : null}
                </div>
              )}
            </div>

            <div className="flex items-center gap-3 text-xs text-muted-foreground px-3">
              <span>{formatTimestamp(c.created_at)}</span>

              {/* Heart like */}
              <button
                onClick={handleLike}
                className="flex items-center gap-1 hover:text-destructive transition-colors"
              >
                <Heart className={`h-3.5 w-3.5 ${isLiked ? 'fill-destructive text-destructive' : ''}`} />
                {likesCount > 0 && <span>{likesCount}</span>}
              </button>

              {/* Reply — only on top-level comments */}
              {!isReply && (
                <button
                  onClick={() => setShowReply(!showReply)}
                  className="flex items-center gap-1 hover:text-foreground transition-colors"
                >
                  <CornerDownRight className="h-3.5 w-3.5" />
                  {showReply ? 'Cancel' : 'Reply'}
                </button>
              )}

              {/* Share as post */}
              <button
                onClick={() => setShowShareModal(true)}
                className="flex items-center gap-1 hover:text-foreground transition-colors"
              >
                <Share2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Reply input — passes parentId for proper nesting */}
        {showReply && !isReply && (
          <div className="ml-10">
            <CommentInput
              postId={typeof c.post === 'number' ? c.post : Number(c.post)}
              parentId={c.id}
              isReply
              onSubmit={handleReplySubmitted}
            />
          </div>
        )}

        {/* Nested replies */}
        {replies.length > 0 && (
          <div className="space-y-2 mt-2">
            {replies.map((reply) => (
              <CommentItem key={(reply as CommentResponse).id} comment={reply} isReply />
            ))}
          </div>
        )}
      </div>

      <ShareModal
        isOpen={showShareModal}
        onClose={() => setShowShareModal(false)}
        commentId={c.id}
      />
    </>
  );
}
