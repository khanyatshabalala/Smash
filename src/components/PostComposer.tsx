import { useState, useRef } from 'react';
import { Image, Smile, Radio } from 'lucide-react';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { Card, CardContent } from './ui/card';
import { Avatar, AvatarFallback } from './ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Label } from './ui/label';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { toast } from 'sonner';
import { User } from 'lucide-react';

export function PostComposer() {
  const [content, setContent] = useState('');
  const [mediaFiles, setMediaFiles] = useState<File[]>([]);
  const [showLiveDialog, setShowLiveDialog] = useState(false);
  const [liveSettings, setLiveSettings] = useState({
    title: '',
    visibility: 'public',
    allowComments: true
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const hasContent = content.trim().length > 0 || mediaFiles.length > 0;

  const handlePost = () => {
    if (!hasContent) {
      toast.error('Please write something or add media');
      return;
    }

    toast.success('Post created successfully!');
    setContent('');
    setMediaFiles([]);
  };

  const handleMediaSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setMediaFiles(prev => [...prev, ...files]);
  };

  const handleGoLive = () => {
    if (!liveSettings.title.trim()) {
      toast.error('Please enter a title for your live stream');
      return;
    }
    toast.success('Going live!');
    setShowLiveDialog(false);
  };

  const removeMedia = (index: number) => {
    setMediaFiles(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex gap-3">
          <Avatar>
            <AvatarFallback>
              <User className="h-4 w-4" />
            </AvatarFallback>
          </Avatar>
          
          <div className="flex-1 space-y-3">
            {/* Main content area */}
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
                <Button variant="ghost" size="icon" title="Add emoji">
                  <Smile className="h-5 w-5" />
                </Button>
                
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
                        <Label htmlFor="visibility">Visibility</Label>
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
              
              {hasContent && (
                <Button onClick={handlePost}>Post</Button>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
