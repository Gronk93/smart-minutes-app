import { VoiceRecorder } from '@/components/VoiceRecorder';
import opexiaLogo from '@/assets/opexia-logo.png';
import minutaiLogo from '@/assets/minutai-logo.png';

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/50 bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            {/* Main Logo */}
            <div className="flex items-center gap-2">
              <img 
                src={minutaiLogo} 
                alt="MinutAI Logo" 
                className="h-8 object-contain"
              />
              <span className="text-xs text-muted-foreground">by OpexIA</span>
            </div>
            
            {/* OpexIA Logo */}
            <img 
              src={opexiaLogo} 
              alt="OpexIA Logo" 
              className="h-14 object-contain opacity-80 hover:opacity-100 transition-opacity"
            />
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
            Graba hasta 4 horas de audio. Nuestra IA analizará la conversación 
            y generará una minuta profesional que puedes enviar por WhatsApp o correo.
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
              Hasta 4 horas de grabación con cancelación de ruido
            </p>
          </div>
          
          <div className="glass-card p-6 text-center">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">🤖</span>
            </div>
            <h3 className="font-display font-semibold mb-2">Análisis con IA</h3>
            <p className="text-sm text-muted-foreground">
              IA analiza y extrae los puntos clave de tu reunión
            </p>
          </div>
          
          <div className="glass-card p-6 text-center">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">📱</span>
            </div>
            <h3 className="font-display font-semibold mb-2">Envío Múltiple</h3>
            <p className="text-sm text-muted-foreground">
              Recibe la minuta por WhatsApp y/o correo electrónico
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/50 py-8 mt-16">
        <div className="container max-w-4xl mx-auto px-4 flex flex-col items-center gap-4">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>Powered by</span>
            <img 
              src={opexiaLogo} 
              alt="OpexIA Logo" 
              className="h-6 object-contain opacity-70 hover:opacity-100 transition-opacity"
            />
          </div>
          <p className="text-xs text-muted-foreground/60">© 2026 MinutAI</p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
