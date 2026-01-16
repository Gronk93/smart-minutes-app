import { VoiceRecorder } from '@/components/VoiceRecorder';
import { Linkedin, Facebook, Instagram } from 'lucide-react';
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

        {/* OpexIA Promo Section */}
        <div className="mt-20 relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/20 via-accent/10 to-primary/5 border border-primary/20 p-8 md:p-12">
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-accent/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
          
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-6">
              <img 
                src={opexiaLogo} 
                alt="OpexIA Logo" 
                className="h-12 object-contain"
              />
              <span className="text-xs px-2 py-1 bg-primary/20 text-primary rounded-full font-medium">
                Servicios Premium
              </span>
            </div>
            
            <h3 className="font-display text-2xl md:text-3xl font-bold mb-4">
              ¿Necesitas soluciones <span className="gradient-text">personalizadas</span>?
            </h3>
            
            <p className="text-muted-foreground mb-8 max-w-2xl">
              En OpexIA desarrollamos tecnología a la medida de tu negocio. 
              Desde automatizaciones inteligentes hasta aplicaciones completas con IA.
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              <div className="flex items-start gap-3 p-4 rounded-xl bg-background/50 backdrop-blur-sm">
                <span className="text-2xl">⚙️</span>
                <div>
                  <h4 className="font-semibold text-sm">Automatizaciones</h4>
                  <p className="text-xs text-muted-foreground">
                    Optimiza tus procesos con flujos automatizados e IA
                  </p>
                </div>
              </div>
              
              <div className="flex items-start gap-3 p-4 rounded-xl bg-background/50 backdrop-blur-sm">
                <span className="text-2xl">💻</span>
                <div>
                  <h4 className="font-semibold text-sm">Apps Personalizadas</h4>
                  <p className="text-xs text-muted-foreground">
                    Aplicaciones web y móviles a tu medida
                  </p>
                </div>
              </div>
              
              <div className="flex items-start gap-3 p-4 rounded-xl bg-background/50 backdrop-blur-sm">
                <span className="text-2xl">🎯</span>
                <div>
                  <h4 className="font-semibold text-sm">Consultoría IA</h4>
                  <p className="text-xs text-muted-foreground">
                    Estrategias de transformación digital
                  </p>
                </div>
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4">
              <a 
                href="https://wa.me/5212345678901?text=Hola%2C%20me%20interesa%20conocer%20más%20sobre%20los%20servicios%20de%20OpexIA" 
                target="_blank" 
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#25D366] hover:bg-[#20BD5A] text-white font-semibold rounded-xl transition-all hover:scale-105 shadow-lg shadow-[#25D366]/25"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                </svg>
                Contáctanos por WhatsApp
              </a>
              
              <a 
                href="https://opexia.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-background hover:bg-muted border border-border font-semibold rounded-xl transition-all hover:scale-105"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                </svg>
                Visita nuestra web
              </a>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/50 py-8 mt-16">
        <div className="container max-w-4xl mx-auto px-4 flex flex-col items-center gap-6">
          {/* Social Media Links */}
          <div className="flex items-center gap-4">
            <a
              href="https://www.linkedin.com/company/opexia"
              target="_blank"
              rel="noopener noreferrer"
              className="w-10 h-10 rounded-full bg-muted/50 hover:bg-primary/20 flex items-center justify-center transition-all hover:scale-110"
              aria-label="LinkedIn"
            >
              <Linkedin className="w-5 h-5 text-muted-foreground hover:text-primary" />
            </a>
            <a
              href="https://www.facebook.com/opexia"
              target="_blank"
              rel="noopener noreferrer"
              className="w-10 h-10 rounded-full bg-muted/50 hover:bg-primary/20 flex items-center justify-center transition-all hover:scale-110"
              aria-label="Facebook"
            >
              <Facebook className="w-5 h-5 text-muted-foreground hover:text-primary" />
            </a>
            <a
              href="https://www.instagram.com/opexia"
              target="_blank"
              rel="noopener noreferrer"
              className="w-10 h-10 rounded-full bg-muted/50 hover:bg-primary/20 flex items-center justify-center transition-all hover:scale-110"
              aria-label="Instagram"
            >
              <Instagram className="w-5 h-5 text-muted-foreground hover:text-primary" />
            </a>
          </div>
          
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
