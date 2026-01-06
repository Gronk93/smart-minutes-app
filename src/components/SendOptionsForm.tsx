import { useState } from 'react';
import { Phone, Mail, Send, Loader2, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface SendOptionsFormProps {
  minutes: string;
  meetingName: string;
  meetingDate: string;
  className?: string;
}

export const SendOptionsForm = ({ minutes, meetingName, meetingDate, className }: SendOptionsFormProps) => {
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [sendWhatsApp, setSendWhatsApp] = useState(true);
  const [sendEmail, setSendEmail] = useState(false);
  const [sending, setSending] = useState(false);
  const [sentWhatsApp, setSentWhatsApp] = useState(false);
  const [sentEmail, setSentEmail] = useState(false);
  const { toast } = useToast();

  const formatPhone = (value: string) => {
    const numbers = value.replace(/\D/g, '');
    return numbers.slice(0, 15);
  };

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const meetingTitle = `${meetingName.toUpperCase()} ${meetingDate}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!sendWhatsApp && !sendEmail) {
      toast({
        title: "Selecciona una opción",
        description: "Por favor selecciona al menos una forma de envío.",
        variant: "destructive",
      });
      return;
    }

    if (sendWhatsApp && phone.length < 10) {
      toast({
        title: "Número inválido",
        description: "Por favor ingresa un número de WhatsApp válido.",
        variant: "destructive",
      });
      return;
    }

    if (sendEmail && !validateEmail(email)) {
      toast({
        title: "Correo inválido",
        description: "Por favor ingresa un correo electrónico válido.",
        variant: "destructive",
      });
      return;
    }

    setSending(true);

    try {
      // Send WhatsApp
      if (sendWhatsApp) {
        const encodedMessage = encodeURIComponent(
          `📋 *MINUTA: ${meetingTitle}*\n\n${minutes}\n\n_Generado con MinutAI by OpexIA_`
        );
        
        let formattedPhone = phone.replace(/^0+/, '');
        if (!formattedPhone.startsWith('+')) {
          if (formattedPhone.length === 10) {
            formattedPhone = '52' + formattedPhone;
          }
        }

        const whatsappUrl = `https://wa.me/${formattedPhone}?text=${encodedMessage}`;
        
        const link = document.createElement('a');
        link.href = whatsappUrl;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        setSentWhatsApp(true);
      }

      // Send Email
      if (sendEmail) {
        const { error } = await supabase.functions.invoke('send-minutes-email', {
          body: {
            email,
            meetingTitle,
            minutes,
          }
        });

        if (error) throw error;
        setSentEmail(true);
      }

      toast({
        title: "¡Enviado!",
        description: sendWhatsApp && sendEmail 
          ? "WhatsApp abierto y correo enviado." 
          : sendWhatsApp 
            ? "WhatsApp se abrirá en una nueva pestaña."
            : "Correo enviado exitosamente.",
      });

    } catch (err) {
      console.error('Error sending:', err);
      toast({
        title: "Error al enviar",
        description: "Hubo un problema al enviar. Intenta de nuevo.",
        variant: "destructive",
      });
    } finally {
      setSending(false);
    }
  };

  const allSent = (sendWhatsApp && sentWhatsApp) && (!sendEmail || sentEmail);

  return (
    <div className={cn("glass-card p-6 animate-fade-in", className)}>
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-success/10 flex items-center justify-center">
          <Send className="w-5 h-5 text-success" />
        </div>
        <div>
          <h3 className="font-display text-lg font-semibold">Enviar Minuta</h3>
          <p className="text-sm text-muted-foreground">Recibe la minuta por WhatsApp y/o correo</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* WhatsApp Option */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Checkbox
              id="sendWhatsApp"
              checked={sendWhatsApp}
              onCheckedChange={(checked) => setSendWhatsApp(checked as boolean)}
            />
            <label htmlFor="sendWhatsApp" className="flex items-center gap-2 text-sm font-medium cursor-pointer">
              <Phone className="w-4 h-4 text-success" />
              Enviar por WhatsApp
            </label>
            {sentWhatsApp && <CheckCircle className="w-4 h-4 text-success" />}
          </div>
          {sendWhatsApp && (
            <div className="relative ml-6">
              <Input
                type="tel"
                placeholder="Ej: 5512345678"
                value={phone}
                onChange={(e) => setPhone(formatPhone(e.target.value))}
                className="pl-8 h-11"
                disabled={sentWhatsApp}
              />
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
                +
              </span>
            </div>
          )}
        </div>

        {/* Email Option */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Checkbox
              id="sendEmail"
              checked={sendEmail}
              onCheckedChange={(checked) => setSendEmail(checked as boolean)}
            />
            <label htmlFor="sendEmail" className="flex items-center gap-2 text-sm font-medium cursor-pointer">
              <Mail className="w-4 h-4 text-primary" />
              Enviar por Correo
            </label>
            {sentEmail && <CheckCircle className="w-4 h-4 text-success" />}
          </div>
          {sendEmail && (
            <div className="ml-6">
              <Input
                type="email"
                placeholder="ejemplo@correo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-11"
                disabled={sentEmail}
              />
            </div>
          )}
        </div>

        <Button
          type="submit"
          className={cn(
            "w-full h-12 text-base font-medium gap-2",
            allSent && "bg-success hover:bg-success"
          )}
          disabled={sending || allSent || (!sendWhatsApp && !sendEmail)}
        >
          {sending ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Enviando...
            </>
          ) : allSent ? (
            <>
              <CheckCircle className="w-5 h-5" />
              ¡Enviado!
            </>
          ) : (
            <>
              <Send className="w-5 h-5" />
              Enviar Minuta: {meetingTitle}
            </>
          )}
        </Button>
      </form>
    </div>
  );
};
