import { VoiceRecorder } from '@/components/VoiceRecorder';
import { Mic } from 'lucide-react';

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/50 bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
              <Mic className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="font-display text-xl font-bold">Meeting Recorder</h1>
              <p className="text-xs text-muted-foreground">Minuta automática con IA</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container max-w-4xl mx-auto px-4 py-8 md:py-16">
        {/* Hero Section */}
        <div className="text-center mb-12 space-y-4">
          <h2 className="font-display text-3xl md:text-4xl font-bold">
            Graba tu reunión, <br />
            <span className="gradient-text">obtén la minuta al instante</span>
          </h2>
          <p className="text-muted-foreground max-w-lg mx-auto">
            Graba hasta 2 horas de audio. Nuestra IA analizará la conversación 
            y generará una minuta profesional que puedes enviar por WhatsApp.
          </p>
        </div>

        {/* Voice Recorder */}
        <VoiceRecorder />

        {/* Features */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass-card p-6 text-center">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">🎙️</span>
            </div>
            <h3 className="font-display font-semibold mb-2">Grabación de Calidad</h3>
            <p className="text-sm text-muted-foreground">
              Hasta 2 horas de grabación con cancelación de ruido
            </p>
          </div>
          
          <div className="glass-card p-6 text-center">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">🤖</span>
            </div>
            <h3 className="font-display font-semibold mb-2">Análisis con IA</h3>
            <p className="text-sm text-muted-foreground">
              Gemini analiza y extrae los puntos clave de tu reunión
            </p>
          </div>
          
          <div className="glass-card p-6 text-center">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">📱</span>
            </div>
            <h3 className="font-display font-semibold mb-2">Envío por WhatsApp</h3>
            <p className="text-sm text-muted-foreground">
              Recibe la minuta directo en tu celular con un clic
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/50 py-6 mt-16">
        <div className="container max-w-4xl mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>Meeting Recorder AI • Powered by Gemini</p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
