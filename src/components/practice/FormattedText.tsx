import type { ReactNode } from 'react';

function parseInline(text: string, keyPrefix: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={`${keyPrefix}-${i}`} className="text-gold-300 font-semibold">{part.slice(2, -2)}</strong>;
    }
    return <span key={`${keyPrefix}-${i}`}>{part}</span>;
  });
}

export function FormattedText({ text, className }: { text: string; className?: string }) {
  const paragraphs = text.split(/\n+/).filter((p) => p.trim().length > 0);
  return (
    <div className={className ?? 'space-y-1.5'}>
      {paragraphs.map((p, i) => <p key={i} className="leading-snug whitespace-pre-wrap">{parseInline(p, String(i))}</p>)}
    </div>
  );
}
