import { Heart, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface SmashPassButtonsProps {
  onSmash: () => void;
  onPass: () => void;
}

export function SmashPassButtons({ onSmash, onPass }: SmashPassButtonsProps) {
  return (
    <div className="fixed bottom-20 left-0 right-0 p-4 bg-background/95 backdrop-blur-sm border-t lg:static lg:bg-transparent lg:backdrop-blur-none lg:border-t-0">
      <div className="flex gap-4 max-w-md mx-auto">
        <Button
          variant="outline"
          size="lg"
          className="flex-1 h-14 text-base"
          onClick={onPass}
        >
          <X className="h-6 w-6 mr-2" />
          Pass
        </Button>
        <Button
          size="lg"
          className="flex-1 h-14 text-base bg-gradient-to-r from-pink-500 to-red-500 hover:from-pink-600 hover:to-red-600"
          onClick={onSmash}
        >
          <Heart className="h-6 w-6 mr-2" />
          Smash
        </Button>
      </div>
    </div>
  );
}
