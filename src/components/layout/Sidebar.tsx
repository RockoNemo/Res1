import { NavLink } from 'react-router-dom';
import { NAV_ITEMS } from './navConfig';
import { clsx } from '@/lib/clsx';

export function Sidebar({ mobileOpen, onNavigate }: { mobileOpen: boolean; onNavigate: () => void }) {
  return (
    <aside
      className={clsx(
        'fixed lg:sticky top-0 left-0 z-40 h-svh w-64 shrink-0 border-r border-ink-600 bg-ink-900/95 backdrop-blur-sm transition-transform duration-200 lg:translate-x-0',
        mobileOpen ? 'translate-x-0' : '-translate-x-full',
      )}
    >
      <div className="flex items-center gap-2.5 px-5 py-5 border-b border-ink-600">
        <div className="flex h-9 w-9 items-center justify-center rounded-md bg-gradient-to-br from-gold-400 to-gold-600 text-ink-950 font-heading font-bold shadow-md shadow-black/40 shrink-0">
          20
        </div>
        <div className="min-w-0">
          <div className="font-display text-gold-300 text-sm leading-tight truncate">Ultimate DM</div>
          <div className="text-parchment-300/50 text-[11px] leading-tight">Companion</div>
        </div>
      </div>
      <nav className="flex flex-col gap-1 p-3 overflow-y-auto h-[calc(100%-4.5rem)]">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            onClick={onNavigate}
            className={({ isActive }) =>
              clsx(
                'flex items-center gap-3 rounded-md px-3 py-2.5 text-sm transition-colors',
                isActive
                  ? 'bg-gold-500/15 text-gold-300 border-l-2 border-gold-500 pl-[10px]'
                  : 'text-parchment-200/80 hover:bg-ink-700/60 hover:text-parchment-100 border-l-2 border-transparent pl-[10px]',
              )
            }
          >
            <Icon size={17} />
            <span className="truncate">{label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
