import { Share2, Facebook, Linkedin, Instagram, Twitch } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { Separator } from './ui/separator';
import { toast } from 'sonner';
import type { Post, Comment } from '../types';
import { useState } from 'react';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  post?: Post;
  comment?: Comment;
}

export function ShareModal({ isOpen, onClose, post: _post, comment }: ShareModalProps) {
  const [caption, setCaption] = useState('');

  const handleShareToSmash = () => {
    toast.success('Shared to your feed!');
    setCaption('');
    onClose();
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
            Share {comment ? 'Comment' : 'Post'}
          </DialogTitle>
          <DialogDescription>
            Share this {comment ? 'comment' : 'post'} to your Smash feed or other social platforms
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Share to Smash */}
          <div className="space-y-3">
            <h4 className="font-medium">Share to Smash</h4>
            <Textarea
              placeholder="Add a caption (optional)"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              className="min-h-[100px] resize-none"
            />
            <Button onClick={handleShareToSmash} className="w-full">
              Share to Feed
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
