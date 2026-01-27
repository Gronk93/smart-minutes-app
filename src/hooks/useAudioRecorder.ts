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
        try {
          const displayStream = await navigator.mediaDevices.getDisplayMedia({
            video: true, // Requerido para obtener audio del sistema
            audio: true
          });
          
          // Detener la pista de video, solo necesitamos audio
          displayStream.getVideoTracks().forEach(track => track.stop());
          
          const audioTracks = displayStream.getAudioTracks();
          if (audioTracks.length === 0) {
            displayStream.getTracks().forEach(track => track.stop());
            throw new Error('NO_AUDIO_SHARED');
          }
          
          streamsRef.current.push(displayStream);
          combinedStream = new MediaStream(audioTracks);
        } catch (err: any) {
          if (err.message === 'NO_AUDIO_SHARED') {
            throw new Error('No se detectó audio. Selecciona una PESTAÑA del navegador (no pantalla completa) y marca "Compartir audio de la pestaña".');
          }
          throw err;
        }

      } else {
        // Ambos: micrófono + audio del sistema
        // Primero obtenemos el mic para tenerlo listo
        const micStream = await navigator.mediaDevices.getUserMedia({ 
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          } 
        });
        
        let displayStream: MediaStream;
        try {
          displayStream = await navigator.mediaDevices.getDisplayMedia({
            video: true,
            audio: true
          });
        } catch (err) {
          // Si cancela la selección, limpiar mic
          micStream.getTracks().forEach(track => track.stop());
          throw err;
        }

        // Detener video track
        displayStream.getVideoTracks().forEach(track => track.stop());
        
        const displayAudioTracks = displayStream.getAudioTracks();
        
        // Si no hay audio del sistema, aún podemos grabar solo el mic
        // pero avisamos al usuario
        if (displayAudioTracks.length === 0) {
          console.warn('No system audio detected, recording microphone only');
        }
        
        streamsRef.current.push(micStream, displayStream);

        // Combinar audio usando AudioContext
        const audioContext = new AudioContext();
        const destination = audioContext.createMediaStreamDestination();

        const micSource = audioContext.createMediaStreamSource(micStream);
        micSource.connect(destination);

        if (displayAudioTracks.length > 0) {
          const displaySource = audioContext.createMediaStreamSource(
            new MediaStream(displayAudioTracks)
          );
          displaySource.connect(destination);
        }

        combinedStream = destination.stream;
      }

      // Configurar MediaRecorder con bitrate muy bajo optimizado para voz
      // 16kbps es calidad de WhatsApp - perfecta para voz, ~7MB/hora
      const mediaRecorder = new MediaRecorder(combinedStream, {
        mimeType: 'audio/webm;codecs=opus',
        audioBitsPerSecond: 16000 // 16kbps - calidad voz, ~7MB/hora, 2hrs = ~14MB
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
      if (err.name === 'NotAllowedError' || err.name === 'AbortError') {
        setError('Permiso denegado o cancelado. Intenta de nuevo.');
      } else if (err.message?.includes('No se detectó audio') || err.message?.includes('PESTAÑA')) {
        setError(err.message);
      } else if (err.name === 'NotFoundError') {
        setError('No se encontró dispositivo de audio. Verifica tu micrófono.');
      } else {
        setError('Error al iniciar grabación. Para conferencias: selecciona una PESTAÑA y marca "Compartir audio".');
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
