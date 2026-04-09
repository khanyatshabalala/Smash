import { ShieldAlert } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';

export function ScreenshotDeterrent() {
  return (
    <div className="fixed inset-0 pointer-events-none z-50">
      {/* Watermark pattern */}
      <div
        className="absolute inset-0 opacity-5"
        style={{
          backgroundImage: `repeating-linear-gradient(
            45deg,
            transparent,
            transparent 100px,
            currentColor 100px,
            currentColor 101px
          )`
        }}
      />
      
      {/* Corner notice */}
      <div className="absolute top-20 right-4 pointer-events-auto max-w-sm">
        <Alert variant="destructive" className="bg-destructive/10 border-destructive/50">
          <ShieldAlert className="h-4 w-4" />
          <AlertTitle>Screenshot Protection</AlertTitle>
          <AlertDescription className="text-sm">
            Screenshots are disabled to protect user privacy.
          </AlertDescription>
        </Alert>
      </div>
      
      {/* Diagonal watermarks */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="transform rotate-[-45deg] text-destructive/10 text-6xl font-bold select-none">
          SMASH - PROTECTED CONTENT
        </div>
      </div>
    </div>
  );
}
