import { useState, useRef } from 'react';
import { Image, Radio } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { UserAvatar } from '@/components/common/UserAvatar';
import { EmojiPicker } from '@/components/common/EmojiPicker';
import { useAuth } from '@/features/auth/context/AuthContext';
import { toast } from 'sonner';
import * as postsService from '@/services/posts.service';

interface PostComposerProps {
  onPostCreated?: () => void;
}

export function PostComposer({ onPostCreated }: PostComposerProps) {
  const { user } = useAuth();
  const [content, setContent] = useState('');
  const [mediaFiles, setMediaFiles] = useState<File[]>([]);
  const [privacy, setPrivacy] = useState('friends');
  const [isPosting, setIsPosting] = useState(false);
  const [showLiveDialog, setShowLiveDialog] = useState(false);
  const [liveSettings, setLiveSettings] = useState({
    title: '',
    description: '',
    visibility: 'public',
    allowComments: true
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const hasContent = content.trim().length > 0 || mediaFiles.length > 0;

  const handlePost = async () => {
    if (!hasContent) {
      toast.error('Please write something or add media');
      return;
    }

    setIsPosting(true);
    try {
      if (mediaFiles.length > 0) {
        // Upload with media
        const file = mediaFiles[0];
        const type = file.type.startsWith('video/') ? 'video-caption' : 'image-caption';
        await postsService.createPostWithMedia({
          content,
          type,
          caption: content,
          privacy,
          media: file,
        });
      } else {
        // Text-only post
        await postsService.createPost({
          content,
          type: 'text',
          privacy,
        });
      }

      toast.success('Post created!');
      setContent('');
      setMediaFiles([]);
      onPostCreated?.();
    } catch {
      toast.error('Failed to create post');
    } finally {
      setIsPosting(false);
    }
  };

  const handleGoLive = async () => {
    if (!liveSettings.title.trim()) {
      toast.error('Please enter a title for your live stream');
      return;
    }

    try {
      await postsService.createPost({
        type: 'live',
        content: liveSettings.description,
        caption: liveSettings.title,
        privacy: liveSettings.visibility,
      });
      toast.success('Live stream started!');
      setShowLiveDialog(false);
      onPostCreated?.();
    } catch {
      toast.error('Failed to start live stream');
    }
  };

  const handleMediaSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setMediaFiles(prev => [...prev, ...files]);
  };

  const removeMedia = (index: number) => {
    setMediaFiles(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex gap-3">
          <UserAvatar user={user} size="md" />
          
          <div className="flex-1 space-y-3">
            <Textarea
              placeholder="What's on your mind?"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="min-h-[100px] resize-none"
            />

            {/* Media preview */}
            {mediaFiles.length > 0 && (
              <div className="grid grid-cols-2 gap-2">
                {mediaFiles.map((file, index) => (
                  <div key={index} className="relative bg-muted rounded-lg p-3">
                    <p className="text-sm truncate">{file.name}</p>
                    <button
                      onClick={() => removeMedia(index)}
                      className="absolute top-1 right-1 bg-destructive text-white rounded-full w-5 h-5 flex items-center justify-center text-xs hover:bg-destructive/90"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Actions */}
            <div className="flex items-center justify-between pt-2 border-t">
              <div className="flex gap-2">
                <EmojiPicker onEmojiSelect={(emoji) => setContent(prev => prev + emoji)} />
                
                <Button 
                  variant="ghost" 
                  size="icon" 
                  title="Add media"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Image className="h-5 w-5" />
                </Button>

                <Dialog open={showLiveDialog} onOpenChange={setShowLiveDialog}>
                  <DialogTrigger asChild>
                    <Button variant="ghost" size="icon" title="Go live">
                      <Radio className="h-5 w-5" />
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Live Stream Settings</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="live-title">Title</Label>
                        <Input
                          id="live-title"
                          placeholder="What's your live stream about?"
                          value={liveSettings.title}
                          onChange={(e) => setLiveSettings({ ...liveSettings, title: e.target.value })}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="live-desc">Description</Label>
                        <Textarea
                          id="live-desc"
                          placeholder="Describe your stream..."
                          value={liveSettings.description}
                          onChange={(e) => setLiveSettings({ ...liveSettings, description: e.target.value })}
                          className="min-h-[80px] resize-none"
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label>Visibility</Label>
                        <Select
                          value={liveSettings.visibility}
                          onValueChange={(v) => setLiveSettings({ ...liveSettings, visibility: v })}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="public">Public</SelectItem>
                            <SelectItem value="friends">Friends Only</SelectItem>
                            <SelectItem value="private">Private</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          id="allow-comments"
                          checked={liveSettings.allowComments}
                          onChange={(e) => setLiveSettings({ ...liveSettings, allowComments: e.target.checked })}
                          className="h-4 w-4"
                        />
                        <Label htmlFor="allow-comments" className="cursor-pointer">
                          Allow comments
                        </Label>
                      </div>
                      
                      <Button onClick={handleGoLive} className="w-full">
                        Start Live Stream
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*,video/*"
                  multiple
                  onChange={handleMediaSelect}
                  className="hidden"
                />
              </div>
              
              <div className="flex items-center gap-2">
                <Select value={privacy} onValueChange={setPrivacy}>
                  <SelectTrigger className="w-28 h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="public">Public</SelectItem>
                    <SelectItem value="friends">Friends</SelectItem>
                    <SelectItem value="private">Only Me</SelectItem>
                  </SelectContent>
                </Select>

                {hasContent && (
                  <Button onClick={handlePost} disabled={isPosting}>
                    {isPosting ? 'Posting...' : 'Post'}
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
