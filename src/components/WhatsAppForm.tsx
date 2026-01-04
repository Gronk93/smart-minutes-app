import { useState } from 'react';
import { Phone, Send, Loader2, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

interface WhatsAppFormProps {
  minutes: string;
  className?: string;
}

export const WhatsAppForm = ({ minutes, className }: WhatsAppFormProps) => {
  const [phone, setPhone] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const { toast } = useToast();

  const formatPhone = (value: string) => {
    // Only allow numbers
    const numbers = value.replace(/\D/g, '');
    return numbers.slice(0, 15);
  };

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

    // Create WhatsApp link with the minutes
    const encodedMessage = encodeURIComponent(
      `📋 *MINUTA DE REUNIÓN*\n\n${minutes}\n\n_Generado con Meeting Recorder AI_`
    );
    
    // Format phone number (remove leading zeros, add country code if needed)
    let formattedPhone = phone.replace(/^0+/, '');
    if (!formattedPhone.startsWith('+')) {
      // Assume Mexican number if no country code
      if (formattedPhone.length === 10) {
        formattedPhone = '52' + formattedPhone;
      }
    }

    const whatsappUrl = `https://wa.me/${formattedPhone}?text=${encodedMessage}`;

    // Short delay for UX
    await new Promise(resolve => setTimeout(resolve, 500));
    
    setSending(false);
    setSent(true);

    toast({
      title: "¡Listo!",
      description: "WhatsApp se abrirá en una nueva pestaña.",
    });

    // Use direct navigation instead of window.open to avoid popup blockers
    // Create a link and click it
    const link = document.createElement('a');
    link.href = whatsappUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className={cn("glass-card p-6 animate-fade-in", className)}>
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-success/10 flex items-center justify-center">
          <Phone className="w-5 h-5 text-success" />
        </div>
        <div>
          <h3 className="font-display text-lg font-semibold">Enviar por WhatsApp</h3>
          <p className="text-sm text-muted-foreground">Recibe la minuta en tu celular</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="relative">
          <Input
            type="tel"
            placeholder="Ej: 5512345678"
            value={phone}
            onChange={(e) => setPhone(formatPhone(e.target.value))}
            className="pl-12 h-12 text-lg"
            disabled={sent}
          />
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground">
            +
          </span>
        </div>

        <Button
          type="submit"
          className={cn(
            "w-full h-12 text-base font-medium gap-2",
            sent && "bg-success hover:bg-success"
          )}
          disabled={sending || sent}
        >
          {sending ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Preparando...
            </>
          ) : sent ? (
            <>
              <CheckCircle className="w-5 h-5" />
              ¡Enviado!
            </>
          ) : (
            <>
              <Send className="w-5 h-5" />
              Enviar Minuta
            </>
          )}
        </Button>
      </form>
    </div>
  );
};
