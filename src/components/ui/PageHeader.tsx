import type { ReactNode } from 'react';

export function PageHeader({ title, subtitle, icon, actions }: { title: string; subtitle?: string; icon?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="flex items-center gap-3">
        {icon && <span className="text-gold-400">{icon}</span>}
        <div>
          <h1 className="font-display text-2xl md:text-3xl text-gold-300 tracking-wide">{title}</h1>
          {subtitle && <p className="mt-1 text-parchment-300/60 text-sm max-w-xl">{subtitle}</p>}
        </div>
      </div>
      {actions && <div className="flex items-center gap-2 flex-wrap">{actions}</div>}
    </div>
  );
}
