import { useState, useEffect, useRef, useCallback } from 'react';
import { Smile } from 'lucide-react';
import { Button } from '@/components/ui/button';
import data from '@emoji-mart/data';
import { Picker } from 'emoji-mart';

interface EmojiPickerProps {
  onEmojiSelect: (emoji: string) => void;
  triggerSize?: 'default' | 'sm' | 'icon';
}

export function EmojiPicker({ onEmojiSelect, triggerSize = 'icon' }: EmojiPickerProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const pickerRef = useRef<HTMLElement | null>(null);

  const handleEmojiSelect = useCallback((emoji: { native: string }) => {
    onEmojiSelect(emoji.native);
    setOpen(false);
  }, [onEmojiSelect]);

  useEffect(() => {
    if (!open || !containerRef.current) return;

    // Only create picker once
    if (!pickerRef.current) {
      const picker = new Picker({
        data,
        onEmojiSelect: handleEmojiSelect,
        theme: document.documentElement.classList.contains('dark') ? 'dark' : 'light',
        previewPosition: 'none',
        skinTonePosition: 'search',
        maxFrequentRows: 2,
      });
      pickerRef.current = picker as unknown as HTMLElement;
    }

    containerRef.current.innerHTML = '';
    containerRef.current.appendChild(pickerRef.current);
  }, [open, handleEmojiSelect]);

  // Close on outside click
  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    // Delay to avoid immediate close
    const timer = setTimeout(() => {
      document.addEventListener('mousedown', handleClickOutside);
    }, 100);

    return () => {
      clearTimeout(timer);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [open]);

  return (
    <div className="relative">
      <Button
        variant="ghost"
        size={triggerSize}
        title="Add emoji"
        onClick={() => setOpen(!open)}
        type="button"
      >
        <Smile className="h-5 w-5" />
      </Button>

      {open && (
        <div
          ref={containerRef}
          className="absolute bottom-full left-0 mb-2 z-50 shadow-lg rounded-lg overflow-hidden"
        />
      )}
    </div>
  );
}
