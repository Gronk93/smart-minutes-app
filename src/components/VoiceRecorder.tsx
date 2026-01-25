import { useState } from 'react';
import { Loader2, RotateCcw, Sparkles, Calendar, FileText, Mic, MonitorSpeaker, Monitor } from 'lucide-react';
import { useAudioRecorder, AudioSource } from '@/hooks/useAudioRecorder';
import { RecordButton } from './RecordButton';
import { AudioWaveform } from './AudioWaveform';
import { Timer } from './Timer';
import { MeetingMinutes } from './MeetingMinutes';
import { SendOptionsForm } from './SendOptionsForm';
import { AudioSourceSelector } from './AudioSourceSelector';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

const formatDate = (date: Date): string => {
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}-${month}-${year}`;
};

const getSourceLabel = (source: AudioSource) => {
  switch (source) {
    case 'microphone': return 'Solo Micrófono';
    case 'system': return 'Audio del Sistema';
    case 'both': return 'Conferencia + Micrófono';
  }
};

const getSourceIcon = (source: AudioSource) => {
  switch (source) {
    case 'microphone': return <Mic className="w-4 h-4" />;
    case 'system': return <Monitor className="w-4 h-4" />;
    case 'both': return <MonitorSpeaker className="w-4 h-4" />;
  }
};

export const VoiceRecorder = () => {
  const {
    state,
    setState,
    duration,
    audioBlob,
    error,
    audioSource,
    startRecording,
    stopRecording,
    resetRecording,
    formatDuration,
    maxDuration,
  } = useAudioRecorder();

  const [minutes, setMinutes] = useState<string | null>(null);
  const [meetingName, setMeetingName] = useState('');
  const [recordingDate, setRecordingDate] = useState<string>('');
  const [showSourceSelector, setShowSourceSelector] = useState(false);
  const { toast } = useToast();

  const handleShowSourceSelector = () => {
    setShowSourceSelector(true);
  };

  const handleSourceSelect = (source: AudioSource) => {
    setShowSourceSelector(false);
    setRecordingDate(formatDate(new Date()));
    startRecording(source);
  };

  const handleAnalyze = async () => {
    if (!audioBlob) return;

    if (!meetingName.trim()) {
      toast({
        title: "Nombre requerido",
        description: "Por favor ingresa un nombre para la reunión.",
        variant: "destructive",
      });
      return;
    }

    setState('processing');

    try {
      const fileName = `audio_${Date.now()}_${Math.random().toString(36).substring(7)}.webm`;
      
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('recordings')
        .upload(fileName, audioBlob, {
          contentType: 'audio/webm',
          upsert: false
        });

      if (uploadError) {
        console.error('Upload error:', uploadError);
        throw new Error('Error al subir el audio');
      }

      const { data, error: fnError } = await supabase.functions.invoke('analyze-meeting', {
        body: { 
          audioPath: uploadData.path,
          duration: formatDuration(duration),
          meetingName: meetingName.trim(),
          meetingDate: recordingDate,
        }
      });

      if (fnError) throw fnError;

      await supabase.storage.from('recordings').remove([uploadData.path]);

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

    } catch (err: any) {
      console.error('Error analyzing meeting:', err);
      setState('idle');
      
      // Extract error message from the response
      let errorMessage = "Hubo un problema al procesar la grabación. Intenta de nuevo.";
      
      if (err?.context?.body) {
        try {
          const errorData = JSON.parse(err.context.body);
          if (errorData?.error) {
            errorMessage = errorData.error;
          }
        } catch {
          // Keep default message
        }
      } else if (err?.message) {
        errorMessage = err.message;
      }
      
      toast({
        title: "Error al analizar",
        description: errorMessage,
        variant: "destructive",
      });
    }
  };

  const handleReset = () => {
    resetRecording();
    setMinutes(null);
    setMeetingName('');
    setRecordingDate('');
    setShowSourceSelector(false);
  };

  const isRecording = state === 'recording';
  const isProcessing = state === 'processing';
  const isDone = state === 'done';
  const hasRecording = audioBlob !== null && state === 'idle';
  const isIdle = state === 'idle' && !audioBlob;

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

        {/* Audio Source Badge - shown when recording or has recording */}
        {(isRecording || hasRecording) && (
          <div className="flex items-center justify-center gap-2 text-muted-foreground">
            {getSourceIcon(audioSource)}
            <span className="text-sm font-medium">{getSourceLabel(audioSource)}</span>
          </div>
        )}

        {/* Date Display - shown when recording or has recording */}
        {(isRecording || hasRecording) && recordingDate && (
          <div className="flex items-center justify-center gap-2 text-muted-foreground">
            <Calendar className="w-4 h-4" />
            <span className="text-sm font-medium">Fecha: {recordingDate}</span>
          </div>
        )}

        {/* Timer */}
        <Timer 
          duration={formatDuration(duration)} 
          maxDuration={formatDuration(maxDuration)}
          isRecording={isRecording}
        />

        {/* Waveform */}
        <AudioWaveform isActive={isRecording} className="justify-center" />

        {/* Audio Source Selector */}
        {showSourceSelector && isIdle && !isRecording && (
          <AudioSourceSelector onSelect={handleSourceSelect} />
        )}

        {/* Start Recording Button - only show when idle and not showing selector */}
        {isIdle && !showSourceSelector && (
          <div className="flex justify-center">
            <RecordButton 
              state={state}
              onStart={handleShowSourceSelector}
              onStop={stopRecording}
            />
          </div>
        )}

        {/* Stop Button while recording */}
        {isRecording && (
          <div className="flex justify-center">
            <RecordButton 
              state={state}
              onStart={handleShowSourceSelector}
              onStop={stopRecording}
            />
          </div>
        )}

        {/* Meeting Name Input - shown after recording is done */}
        {hasRecording && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 justify-center text-muted-foreground mb-2">
              <FileText className="w-4 h-4" />
              <span className="text-sm font-medium">Nombre de la reunión</span>
            </div>
            <Input
              type="text"
              placeholder="Ej: Cierre Trimestral, Junta Directiva..."
              value={meetingName}
              onChange={(e) => setMeetingName(e.target.value)}
              className="text-center text-lg h-12"
              maxLength={100}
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
              disabled={!meetingName.trim()}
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
        {isIdle && !showSourceSelector && (
          <p className="text-sm text-muted-foreground max-w-sm mx-auto">
            Presiona el botón para elegir el modo de grabación: 
            solo micrófono (presencial) o con audio del sistema (conferencias online).
          </p>
        )}
      </div>

      {/* Results Section */}
      {isDone && minutes && (
        <div className="space-y-6">
          <MeetingMinutes content={minutes} />
          <SendOptionsForm 
            minutes={minutes} 
            meetingName={meetingName}
            meetingDate={recordingDate}
          />
          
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
