import { useState, useRef, useCallback } from 'react';

export type RecordingState = 'idle' | 'recording' | 'paused' | 'processing' | 'done';
export type AudioSource = 'microphone' | 'system' | 'both';

const MAX_DURATION_MS = 4 * 60 * 60 * 1000; // 4 hours

export const useAudioRecorder = () => {
  const [state, setState] = useState<RecordingState>('idle');
  const [duration, setDuration] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [audioSource, setAudioSource] = useState<AudioSource>('microphone');

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number>(0);
  const streamsRef = useRef<MediaStream[]>([]);

  const stopAllStreams = useCallback(() => {
    streamsRef.current.forEach(stream => {
      stream.getTracks().forEach(track => track.stop());
    });
    streamsRef.current = [];
  }, []);

  const startRecording = useCallback(async (source: AudioSource = 'microphone') => {
    try {
      setError(null);
      setAudioSource(source);
      
      let combinedStream: MediaStream;

      if (source === 'microphone') {
        // Solo micrófono
        const micStream = await navigator.mediaDevices.getUserMedia({ 
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          } 
        });
        streamsRef.current.push(micStream);
        combinedStream = micStream;

      } else if (source === 'system') {
        // Solo audio del sistema (pantalla/pestaña)
        const displayStream = await navigator.mediaDevices.getDisplayMedia({
          video: true, // Requerido para obtener audio del sistema
          audio: {
            echoCancellation: false,
            noiseSuppression: false,
            autoGainControl: false,
          }
        });
        
        // Detener la pista de video, solo necesitamos audio
        displayStream.getVideoTracks().forEach(track => track.stop());
        
        const audioTracks = displayStream.getAudioTracks();
        if (audioTracks.length === 0) {
          throw new Error('No se pudo capturar el audio del sistema. Asegúrate de seleccionar "Compartir audio" al elegir la pantalla.');
        }
        
        streamsRef.current.push(displayStream);
        combinedStream = new MediaStream(audioTracks);

      } else {
        // Ambos: micrófono + audio del sistema
        const [micStream, displayStream] = await Promise.all([
          navigator.mediaDevices.getUserMedia({ 
            audio: {
              echoCancellation: true,
              noiseSuppression: true,
              autoGainControl: true,
            } 
          }),
          navigator.mediaDevices.getDisplayMedia({
            video: true,
            audio: {
              echoCancellation: false,
              noiseSuppression: false,
              autoGainControl: false,
            }
          })
        ]);

        // Detener video track
        displayStream.getVideoTracks().forEach(track => track.stop());
        
        streamsRef.current.push(micStream, displayStream);

        // Combinar audio usando AudioContext
        const audioContext = new AudioContext();
        const destination = audioContext.createMediaStreamDestination();

        const micSource = audioContext.createMediaStreamSource(micStream);
        micSource.connect(destination);

        const displayAudioTracks = displayStream.getAudioTracks();
        if (displayAudioTracks.length > 0) {
          const displaySource = audioContext.createMediaStreamSource(
            new MediaStream(displayAudioTracks)
          );
          displaySource.connect(destination);
        }

        combinedStream = destination.stream;
      }

      // Configurar MediaRecorder con bitrate bajo optimizado para voz
      // 32kbps es suficiente para voz clara y reduce significativamente el tamaño
      const mediaRecorder = new MediaRecorder(combinedStream, {
        mimeType: 'audio/webm;codecs=opus',
        audioBitsPerSecond: 32000 // 32kbps - óptimo para voz, ~15MB/hora
      });
      
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        setAudioBlob(blob);
        stopAllStreams();
      };

      mediaRecorder.start(1000);
      startTimeRef.current = Date.now();
      setState('recording');

      intervalRef.current = setInterval(() => {
        const elapsed = Date.now() - startTimeRef.current;
        setDuration(elapsed);

        if (elapsed >= MAX_DURATION_MS) {
          stopRecording();
        }
      }, 100);

    } catch (err: any) {
      stopAllStreams();
      if (err.name === 'NotAllowedError') {
        setError('Permiso denegado. Por favor, permite el acceso y selecciona "Compartir audio".');
      } else if (err.message?.includes('audio del sistema')) {
        setError(err.message);
      } else {
        setError('No se pudo iniciar la grabación. Verifica los permisos del navegador.');
      }
      console.error('Error accessing media:', err);
    }
  }, [stopAllStreams]);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && state === 'recording') {
      mediaRecorderRef.current.stop();
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      setState('idle');
    }
  }, [state]);

  const resetRecording = useCallback(() => {
    setAudioBlob(null);
    setDuration(0);
    setState('idle');
    setError(null);
    setAudioSource('microphone');
    chunksRef.current = [];
    stopAllStreams();
  }, [stopAllStreams]);

  const formatDuration = useCallback((ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    if (hours > 0) {
      return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }, []);

  return {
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
    maxDuration: MAX_DURATION_MS,
  };
};
