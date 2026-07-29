import type { ReactNode } from 'react';
import { clsx } from '@/lib/clsx';

const tones: Record<string, string> = {
  gold: 'bg-gold-500/15 text-gold-300 border-gold-600/40',
  blood: 'bg-blood-500/15 text-blood-400 border-blood-500/40',
  arcane: 'bg-arcane-500/15 text-arcane-400 border-arcane-500/40',
  neutral: 'bg-ink-600/50 text-parchment-200 border-ink-500',
  green: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/40',
};

export function Badge({ children, tone = 'neutral', className }: { children: ReactNode; tone?: keyof typeof tones; className?: string }) {
  return (
    <span className={clsx('inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium whitespace-nowrap', tones[tone], className)}>
      {children}
    </span>
  );
}
