import { useState, useRef, useEffect } from 'react';
import { Image, Mic, Play, Pause, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { UserAvatar } from '@/components/common/UserAvatar';
import { EmojiPicker } from '@/components/common/EmojiPicker';
import { useAuth } from '@/features/auth/context/AuthContext';
import { toast } from 'sonner';
import * as postsService from '@/services/posts.service';

interface CommentInputProps {
  postId: string | number;
  parentId?: number | null;
  isReply?: boolean;
  onSubmit?: () => void;
}

export function CommentInput({ postId, parentId, isReply = false, onSubmit }: CommentInputProps) {
  const { user } = useAuth();
  const [content, setContent] = useState('');
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playProgress, setPlayProgress] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const handleSubmit = async () => {
    if (!content.trim() && !mediaFile) {
      toast.error('Please write a comment or add media');
      return;
    }

    setIsSubmitting(true);
    try {
      if (mediaFile) {
        const type = mediaFile.type.startsWith('video/') ? 'video'
          : mediaFile.type.startsWith('audio/') ? 'voice'
          : 'image';
        await postsService.addMediaComment(Number(postId), {
          media: mediaFile,
          type: type as 'image' | 'video' | 'voice',
          content: content || undefined,
          parent: parentId,
        });
      } else {
        await postsService.addComment(Number(postId), {
          content,
          type: 'text',
          parent: parentId,
        });
      }
      toast.success(isReply ? 'Reply posted!' : 'Comment posted!');
      setContent('');
      setMediaFile(null);
      onSubmit?.();
    } catch {
      toast.error('Failed to post comment');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVoiceRecord = async () => {
    if (isRecording) {
      mediaRecorderRef.current?.stop();
      setIsRecording(false);
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const mediaRecorder = new MediaRecorder(stream);
        mediaRecorderRef.current = mediaRecorder;
        audioChunksRef.current = [];

        mediaRecorder.ondataavailable = (event) => {
          audioChunksRef.current.push(event.data);
        };

        mediaRecorder.onstop = () => {
          const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
          const file = new File([audioBlob], 'voice-note.webm', { type: 'audio/webm' });
          const url = URL.createObjectURL(audioBlob);
          setMediaFile(file);
          setAudioUrl(url);
          stream.getTracks().forEach(track => track.stop());
        };

        mediaRecorder.start();
        setIsRecording(true);
      } catch {
        toast.error('Microphone access denied');
      }
    }
  };

  const handlePlayPause = () => {
    if (!audioRef.current || !audioUrl) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  const handleRemoveVoiceNote = () => {
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioUrl(null);
    setMediaFile(null);
    setIsPlaying(false);
    setPlayProgress(0);
    setAudioDuration(0);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <UserAvatar user={user} size="sm" />

        <div className="flex-1 space-y-2">
          <Textarea
            placeholder={isReply ? 'Write a reply...' : 'Write a comment...'}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="min-h-[80px] resize-none"
          />
          
          {/* Voice note preview with playback */}
          {audioUrl && mediaFile && (
            <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
              <button
                onClick={handlePlayPause}
                className="h-8 w-8 flex items-center justify-center rounded-full bg-primary text-primary-foreground flex-shrink-0"
              >
                {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 ml-0.5" />}
              </button>

              <div className="flex-1 min-w-0">
                {/* Progress bar */}
                <div className="h-1.5 bg-primary/20 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary rounded-full transition-all"
                    style={{ width: `${playProgress}%` }}
                  />
                </div>
                <div className="flex justify-between mt-1">
                  <span className="text-xs text-muted-foreground">
                    {formatTime(audioDuration * (playProgress / 100))}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {formatTime(audioDuration)}
                  </span>
                </div>
              </div>

              <button
                onClick={handleRemoveVoiceNote}
                className="text-destructive hover:text-destructive/80 flex-shrink-0"
              >
                <Trash2 className="h-4 w-4" />
              </button>

              {/* Hidden audio element */}
              <audio
                ref={audioRef}
                src={audioUrl}
                onLoadedMetadata={() => {
                  if (audioRef.current) setAudioDuration(audioRef.current.duration);
                }}
                onTimeUpdate={() => {
                  if (audioRef.current && audioDuration > 0) {
                    setPlayProgress((audioRef.current.currentTime / audioDuration) * 100);
                  }
                }}
                onEnded={() => {
                  setIsPlaying(false);
                  setPlayProgress(0);
                }}
              />
            </div>
          )}

          {/* Non-audio file preview */}
          {mediaFile && !audioUrl && (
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

          {/* Recording indicator */}
          {isRecording && (
            <div className="flex items-center gap-2 p-3 bg-destructive/10 rounded-lg border border-destructive/20">
              <Mic className="h-4 w-4 text-destructive animate-pulse" />
              <span className="text-sm font-medium">Recording...</span>
              <button
                onClick={handleVoiceRecord}
                className="ml-auto px-3 py-1 text-sm bg-destructive text-white rounded-md"
              >
                Stop
              </button>
            </div>
          )}

          <div className="flex items-center justify-between">
            <div className="flex gap-1">
              <EmojiPicker onEmojiSelect={(emoji) => setContent(prev => prev + emoji)} />
              
              <label>
                <Button variant="ghost" size="icon" title="Add image/video" type="button" asChild>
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
                title={isRecording ? 'Stop recording' : 'Record voice note'}
                onClick={handleVoiceRecord}
                type="button"
              >
                <Mic className={`h-4 w-4 ${isRecording ? 'text-destructive animate-pulse' : ''}`} />
              </Button>
            </div>
            
            <Button size="sm" onClick={handleSubmit} disabled={isSubmitting || isRecording}>
              {isSubmitting ? '...' : isReply ? 'Reply' : 'Comment'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
