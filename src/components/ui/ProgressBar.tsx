import { clsx } from '@/lib/clsx';

export function ProgressBar({ value, max, tone = 'blood', className }: { value: number; max: number; tone?: 'blood' | 'gold' | 'arcane'; className?: string }) {
  const pct = max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0;
  const colors: Record<string, string> = {
    blood: pct > 50 ? 'bg-emerald-500' : pct > 25 ? 'bg-gold-500' : 'bg-blood-500',
    gold: 'bg-gold-500',
    arcane: 'bg-arcane-500',
  };
  return (
    <div className={clsx('h-2.5 w-full overflow-hidden rounded-full bg-ink-700', className)}>
      <div
        className={clsx('h-full rounded-full transition-all duration-300 ease-out', colors[tone])}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
