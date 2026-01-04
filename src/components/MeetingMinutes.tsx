import { FileText, Copy, Check } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface MeetingMinutesProps {
  content: string;
  className?: string;
}

export const MeetingMinutes = ({ content, className }: MeetingMinutesProps) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={cn("glass-card p-6 animate-fade-in", className)}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <FileText className="w-5 h-5 text-primary" />
          </div>
          <h3 className="font-display text-lg font-semibold">Minuta de Reunión</h3>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleCopy}
          className="gap-2"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 text-success" />
              Copiado
            </>
          ) : (
            <>
              <Copy className="w-4 h-4" />
              Copiar
            </>
          )}
        </Button>
      </div>
      
      <div className="prose prose-sm max-w-none">
        <div className="bg-muted/50 rounded-xl p-4 max-h-[400px] overflow-y-auto">
          <pre className="whitespace-pre-wrap font-sans text-sm text-foreground leading-relaxed">
            {content}
          </pre>
        </div>
      </div>
    </div>
  );
};
