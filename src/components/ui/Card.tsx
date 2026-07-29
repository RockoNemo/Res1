import type { HTMLAttributes, ReactNode } from 'react';
import { clsx } from '@/lib/clsx';

export function Card({ children, className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={clsx('rounded-lg border border-ink-600 bg-ink-850/80 backdrop-blur-sm shadow-lg shadow-black/30', className)} {...rest}>
      {children}
    </div>
  );
}

export function CardHeader({ title, subtitle, icon, right }: { title: ReactNode; subtitle?: ReactNode; icon?: ReactNode; right?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-ink-600 px-4 py-3">
      <div className="flex items-center gap-2.5 min-w-0">
        {icon && <span className="text-gold-400 shrink-0">{icon}</span>}
        <div className="min-w-0">
          <h3 className="font-heading text-gold-200 text-lg leading-tight truncate">{title}</h3>
          {subtitle && <p className="text-parchment-300/60 text-sm truncate">{subtitle}</p>}
        </div>
      </div>
      {right && <div className="shrink-0">{right}</div>}
    </div>
  );
}

export function CardBody({ children, className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={clsx('p-4', className)} {...rest}>{children}</div>;
}
