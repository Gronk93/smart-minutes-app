import { cn } from '@/lib/utils';

interface AudioWaveformProps {
  isActive: boolean;
  className?: string;
}

export const AudioWaveform = ({ isActive, className }: AudioWaveformProps) => {
  return (
    <div className={cn("wave-container h-8", className)}>
      {[1, 2, 3, 4, 5].map((i) => (
        <div
          key={i}
          className={cn(
            "wave-bar",
            isActive ? "bg-recording" : "bg-muted-foreground/30"
          )}
          style={{
            animationPlayState: isActive ? 'running' : 'paused',
            height: isActive ? undefined : '0.5rem',
          }}
        />
      ))}
    </div>
  );
};
