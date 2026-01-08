import { useState } from 'react';
import { Phone, Send, Loader2, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

interface SendOptionsFormProps {
  minutes: string;
  meetingName: string;
  meetingDate: string;
  className?: string;
}

export const SendOptionsForm = ({ minutes, meetingName, meetingDate, className }: SendOptionsFormProps) => {
  const [phone, setPhone] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const { toast } = useToast();

  const formatPhone = (value: string) => {
    const numbers = value.replace(/\D/g, '');
    return numbers.slice(0, 15);
  };

  const meetingTitle = `${meetingName.toUpperCase()} ${meetingDate}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (phone.length < 10) {
      toast({
        title: "Número inválido",
        description: "Por favor ingresa un número de WhatsApp válido.",
        variant: "destructive",
      });
      return;
    }

    setSending(true);

    try {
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
      
      setSent(true);

      toast({
        title: "¡Enviado!",
        description: "WhatsApp se abrirá en una nueva pestaña.",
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

  return (
    <div className={cn("glass-card p-6 animate-fade-in", className)}>
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-success/10 flex items-center justify-center">
          <Send className="w-5 h-5 text-success" />
        </div>
        <div>
          <h3 className="font-display text-lg font-semibold">Enviar Minuta</h3>
          <p className="text-sm text-muted-foreground">Recibe la minuta por WhatsApp</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* WhatsApp Input */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Phone className="w-4 h-4 text-success" />
            <label className="text-sm font-medium">Número de WhatsApp</label>
            {sent && <CheckCircle className="w-4 h-4 text-success" />}
          </div>
          <div className="relative">
            <Input
              type="tel"
              placeholder="Ej: 5512345678"
              value={phone}
              onChange={(e) => setPhone(formatPhone(e.target.value))}
              className="pl-8 h-11"
              disabled={sent}
            />
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
              +
            </span>
          </div>
        </div>

        <Button
          type="submit"
          className={cn(
            "w-full h-12 text-base font-medium gap-2",
            sent && "bg-success hover:bg-success"
          )}
          disabled={sending || sent || phone.length < 10}
        >
          {sending ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Enviando...
            </>
          ) : sent ? (
            <>
              <CheckCircle className="w-5 h-5" />
              ¡Enviado!
            </>
          ) : (
            <>
              <Send className="w-5 h-5" />
              Enviar por WhatsApp
            </>
          )}
        </Button>
      </form>
    </div>
  );
};
