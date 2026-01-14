import { Mic, Monitor, MonitorSpeaker } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AudioSource } from '@/hooks/useAudioRecorder';

interface AudioSourceSelectorProps {
  onSelect: (source: AudioSource) => void;
  disabled?: boolean;
}

export const AudioSourceSelector = ({ onSelect, disabled }: AudioSourceSelectorProps) => {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-center text-foreground">
        ¿Qué deseas grabar?
      </h3>
      
      <div className="grid gap-3">
        <Button
          variant="outline"
          size="lg"
          className="h-auto py-4 px-6 flex items-start gap-4 text-left hover:bg-primary/5 hover:border-primary/50 transition-all"
          onClick={() => onSelect('microphone')}
          disabled={disabled}
        >
          <div className="p-2 rounded-full bg-primary/10">
            <Mic className="w-6 h-6 text-primary" />
          </div>
          <div className="flex-1">
            <p className="font-medium text-foreground">Solo Micrófono</p>
            <p className="text-sm text-muted-foreground">
              Graba tu voz y el audio del ambiente
            </p>
          </div>
        </Button>

        <Button
          variant="outline"
          size="lg"
          className="h-auto py-4 px-6 flex items-start gap-4 text-left hover:bg-primary/5 hover:border-primary/50 transition-all"
          onClick={() => onSelect('both')}
          disabled={disabled}
        >
          <div className="p-2 rounded-full bg-accent/10">
            <MonitorSpeaker className="w-6 h-6 text-accent-foreground" />
          </div>
          <div className="flex-1">
            <p className="font-medium text-foreground">Conferencia en Línea</p>
            <p className="text-sm text-muted-foreground">
              Captura audio del sistema (Zoom, Meet, Teams) + tu micrófono
            </p>
          </div>
        </Button>

        <Button
          variant="outline"
          size="lg"
          className="h-auto py-4 px-6 flex items-start gap-4 text-left hover:bg-muted/50 hover:border-muted-foreground/30 transition-all"
          onClick={() => onSelect('system')}
          disabled={disabled}
        >
          <div className="p-2 rounded-full bg-muted">
            <Monitor className="w-6 h-6 text-muted-foreground" />
          </div>
          <div className="flex-1">
            <p className="font-medium text-foreground">Solo Audio del Sistema</p>
            <p className="text-sm text-muted-foreground">
              Solo lo que se escucha en tu computadora
            </p>
          </div>
        </Button>
      </div>

      <p className="text-xs text-muted-foreground text-center mt-4">
        💡 Para conferencias en línea, selecciona "Compartir audio de pestaña" cuando el navegador lo solicite
      </p>
    </div>
  );
};
