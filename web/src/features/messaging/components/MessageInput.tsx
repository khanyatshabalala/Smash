import { useState } from 'react';
import { Send, Image, Video, Mic } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { EmojiPicker } from '@/components/common/EmojiPicker';

interface MessageInputProps {
  onSend: (content: string) => void;
}

export function MessageInput({ onSend }: MessageInputProps) {
  const [messageInput, setMessageInput] = useState('');

  const handleSend = () => {
    if (!messageInput.trim()) return;
    onSend(messageInput);
    setMessageInput('');
  };

  return (
    <div className="p-4 border-t">
      <div className="flex gap-2">
        <Button variant="ghost" size="icon">
          <Image className="h-5 w-5" />
        </Button>
        <Button variant="ghost" size="icon">
          <Video className="h-5 w-5" />
        </Button>
        <Button variant="ghost" size="icon">
          <Mic className="h-5 w-5" />
        </Button>
        <EmojiPicker onEmojiSelect={(emoji) => setMessageInput(prev => prev + emoji)} />

        <Input
          placeholder="Type a message..."
          value={messageInput}
          onChange={(e) => setMessageInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          className="flex-1"
        />

        <Button onClick={handleSend} size="icon">
          <Send className="h-5 w-5" />
        </Button>
      </div>
    </div>
  );
}
