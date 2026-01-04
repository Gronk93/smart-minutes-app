import { Mic, Square, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { RecordingState } from '@/hooks/useAudioRecorder';

interface RecordButtonProps {
  state: RecordingState;
  onStart: () => void;
  onStop: () => void;
}

export const RecordButton = ({ state, onStart, onStop }: RecordButtonProps) => {
  const isRecording = state === 'recording';
  const isProcessing = state === 'processing';

  return (
    <button
      onClick={isRecording ? onStop : onStart}
      disabled={isProcessing}
      className={cn(
        "recording-button w-28 h-28 rounded-full flex items-center justify-center transition-all duration-300",
        "focus:outline-none focus:ring-4 focus:ring-primary/30",
        isRecording && "is-recording bg-recording",
        isProcessing && "is-processing bg-processing cursor-not-allowed",
        !isRecording && !isProcessing && "bg-primary hover:scale-105 active:scale-95"
      )}
    >
      {isProcessing ? (
        <Loader2 className="w-10 h-10 text-white animate-spin" />
      ) : isRecording ? (
        <Square className="w-10 h-10 text-white fill-white" />
      ) : (
        <Mic className="w-10 h-10 text-primary-foreground" />
      )}
    </button>
  );
};
