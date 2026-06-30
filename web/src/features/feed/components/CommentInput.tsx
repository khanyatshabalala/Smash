import { useState } from 'react';
import { Image, Mic, Smile } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { UserAvatar } from '@/components/common/UserAvatar';
import { toast } from 'sonner';

interface CommentInputProps {
  postId: string;
  isReply?: boolean;
  onSubmit?: () => void;
}

export function CommentInput({ postId: _postId, isReply = false, onSubmit }: CommentInputProps) {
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
        <UserAvatar size="sm" />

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
