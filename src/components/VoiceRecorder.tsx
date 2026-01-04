import { useState } from 'react';
import { Loader2, RotateCcw, Sparkles } from 'lucide-react';
import { useAudioRecorder } from '@/hooks/useAudioRecorder';
import { RecordButton } from './RecordButton';
import { AudioWaveform } from './AudioWaveform';
import { Timer } from './Timer';
import { MeetingMinutes } from './MeetingMinutes';
import { WhatsAppForm } from './WhatsAppForm';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

export const VoiceRecorder = () => {
  const {
    state,
    setState,
    duration,
    audioBlob,
    error,
    startRecording,
    stopRecording,
    resetRecording,
    formatDuration,
    maxDuration,
  } = useAudioRecorder();

  const [minutes, setMinutes] = useState<string | null>(null);
  const { toast } = useToast();

  const handleAnalyze = async () => {
    if (!audioBlob) return;

    setState('processing');

    try {
      // Convert blob to base64
      const reader = new FileReader();
      const base64Promise = new Promise<string>((resolve) => {
        reader.onloadend = () => {
          const base64 = reader.result as string;
          resolve(base64.split(',')[1]);
        };
      });
      reader.readAsDataURL(audioBlob);
      const base64Audio = await base64Promise;

      const { data, error: fnError } = await supabase.functions.invoke('analyze-meeting', {
        body: { 
          audio: base64Audio,
          duration: formatDuration(duration),
        }
      });

      if (fnError) throw fnError;

      if (data?.minutes) {
        setMinutes(data.minutes);
        setState('done');
        toast({
          title: "¡Análisis completado!",
          description: "Tu minuta de reunión está lista.",
        });
      } else {
        throw new Error('No se recibió respuesta del análisis');
      }

    } catch (err) {
      console.error('Error analyzing meeting:', err);
      setState('idle');
      toast({
        title: "Error al analizar",
        description: "Hubo un problema al procesar la grabación. Intenta de nuevo.",
        variant: "destructive",
      });
    }
  };

  const handleReset = () => {
    resetRecording();
    setMinutes(null);
  };

  const isRecording = state === 'recording';
  const isProcessing = state === 'processing';
  const isDone = state === 'done';
  const hasRecording = audioBlob !== null && state === 'idle';

  return (
    <div className="w-full max-w-2xl mx-auto space-y-8">
      {/* Main Recording Card */}
      <div className="glass-card p-8 text-center space-y-8">
        {/* Status Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-muted">
          <div className={`w-2 h-2 rounded-full ${
            isRecording ? 'bg-recording animate-pulse' : 
            isProcessing ? 'bg-processing animate-pulse' :
            isDone ? 'bg-success' : 'bg-muted-foreground'
          }`} />
          <span className="text-sm font-medium text-muted-foreground">
            {isRecording ? 'Grabando...' : 
             isProcessing ? 'Analizando con IA...' :
             isDone ? 'Minuta generada' :
             hasRecording ? 'Grabación lista' : 'Listo para grabar'}
          </span>
        </div>

        {/* Timer */}
        <Timer 
          duration={formatDuration(duration)} 
          maxDuration={formatDuration(maxDuration)}
          isRecording={isRecording}
        />

        {/* Waveform */}
        <AudioWaveform isActive={isRecording} className="justify-center" />

        {/* Record Button */}
        {!hasRecording && !isDone && (
          <div className="flex justify-center">
            <RecordButton 
              state={state}
              onStart={startRecording}
              onStop={stopRecording}
            />
          </div>
        )}

        {/* Action Buttons */}
        {hasRecording && (
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              onClick={handleAnalyze}
              size="lg"
              className="gap-2 px-8"
            >
              <Sparkles className="w-5 h-5" />
              Generar Minuta con IA
            </Button>
            <Button
              onClick={handleReset}
              variant="outline"
              size="lg"
              className="gap-2"
            >
              <RotateCcw className="w-5 h-5" />
              Nueva Grabación
            </Button>
          </div>
        )}

        {/* Processing State */}
        {isProcessing && (
          <div className="flex flex-col items-center gap-4 py-4">
            <Loader2 className="w-12 h-12 text-primary animate-spin" />
            <p className="text-muted-foreground">
              Analizando tu reunión con inteligencia artificial...
            </p>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="p-4 rounded-xl bg-destructive/10 text-destructive text-sm">
            {error}
          </div>
        )}

        {/* Instructions */}
        {!isRecording && !hasRecording && !isDone && (
          <p className="text-sm text-muted-foreground max-w-sm mx-auto">
            Presiona el botón para iniciar la grabación de tu reunión. 
            Puedes grabar hasta 2 horas de audio.
          </p>
        )}
      </div>

      {/* Results Section */}
      {isDone && minutes && (
        <div className="space-y-6">
          <MeetingMinutes content={minutes} />
          <WhatsAppForm minutes={minutes} />
          
          <div className="text-center">
            <Button
              onClick={handleReset}
              variant="ghost"
              size="lg"
              className="gap-2"
            >
              <RotateCcw className="w-5 h-5" />
              Grabar otra reunión
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
