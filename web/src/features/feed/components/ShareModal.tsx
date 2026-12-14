import { Share2, Facebook, Linkedin, Instagram, Twitch } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { EmojiPicker } from '@/components/common/EmojiPicker';
import { toast } from 'sonner';
import { useState } from 'react';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  post?: Post;
  postId?: number;
  commentId?: number;
  comment?: Comment;
  onShared?: () => void;
}

export function ShareModal({ isOpen, onClose, postId, commentId, onShared }: ShareModalProps) {
  const [caption, setCaption] = useState('');
  const [sharing, setSharing] = useState(false);

  const handleShareToSmash = async () => {
    setSharing(true);
    try {
      const { apiClient } = await import('@/services/api');

      if (commentId) {
        // Share comment as a new post
        await apiClient(`/posts/comments/${commentId}/share/`, {
          method: 'POST',
          body: JSON.stringify({ caption, privacy: 'friends' }),
        });
      } else if (postId) {
        // Re-share a post
        await apiClient(`/posts/${postId}/share/`, { method: 'POST' });
      }

      toast.success('Shared to your feed!');
      setCaption('');
      onShared?.();
      onClose();
    } catch {
      toast.error('Failed to share');
    } finally {
      setSharing(false);
    }
  };

  const handleShareToExternal = (platform: string) => {
    toast.success(`Opening ${platform}...`);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Share2 className="h-5 w-5" />
            Share {commentId ? 'Comment' : 'Post'}
          </DialogTitle>
          <DialogDescription>
            Share this {commentId ? 'comment' : 'post'} to your Smash feed or other social platforms
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Share to Smash */}
          <div className="space-y-3">
            <h4 className="font-medium">Share to Smash</h4>
            <div className="space-y-2">
              <Textarea
                placeholder="Add a caption (optional)"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                className="min-h-[100px] resize-none"
              />
              <EmojiPicker onEmojiSelect={(emoji) => setCaption(prev => prev + emoji)} />
            </div>
            <Button onClick={handleShareToSmash} className="w-full" disabled={sharing}>
              {sharing ? 'Sharing...' : 'Share to Feed'}
            </Button>
          </div>

          <Separator />

          {/* Share to external platforms */}
          <div className="space-y-3">
            <h4 className="font-medium">Share to other platforms</h4>
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="outline"
                onClick={() => handleShareToExternal('Facebook')}
                className="justify-start"
              >
                <Facebook className="h-4 w-4 mr-2" />
                Facebook
              </Button>
              
              <Button
                variant="outline"
                onClick={() => handleShareToExternal('LinkedIn')}
                className="justify-start"
              >
                <Linkedin className="h-4 w-4 mr-2" />
                LinkedIn
              </Button>
              
              <Button
                variant="outline"
                onClick={() => handleShareToExternal('Instagram')}
                className="justify-start"
              >
                <Instagram className="h-4 w-4 mr-2" />
                Instagram
              </Button>
              
              <Button
                variant="outline"
                onClick={() => handleShareToExternal('Threads')}
                className="justify-start"
              >
                <Share2 className="h-4 w-4 mr-2" />
                Threads
              </Button>
              
              <Button
                variant="outline"
                onClick={() => handleShareToExternal('Twitch')}
                className="justify-start"
              >
                <Twitch className="h-4 w-4 mr-2" />
                Twitch
              </Button>
              
              <Button
                variant="outline"
                onClick={() => handleShareToExternal('More')}
                className="justify-start"
              >
                <Share2 className="h-4 w-4 mr-2" />
                More...
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
