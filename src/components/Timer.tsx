import { cn } from '@/lib/utils';

interface TimerProps {
  duration: string;
  maxDuration: string;
  isRecording: boolean;
}

export const Timer = ({ duration, maxDuration, isRecording }: TimerProps) => {
  return (
    <div className="text-center space-y-1">
      <p className={cn(
        "font-display text-4xl font-bold tracking-tight transition-colors",
        isRecording ? "text-recording" : "text-foreground"
      )}>
        {duration}
      </p>
      <p className="text-sm text-muted-foreground">
        Máximo: {maxDuration}
      </p>
    </div>
  );
};
