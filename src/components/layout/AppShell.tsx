import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { Sidebar } from './Sidebar';
import { CampaignSwitcher } from './CampaignSwitcher';
import { DiceRoller } from '@/components/dice/DiceRoller';
import { IconButton } from '@/components/ui/Button';

export function AppShell() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-svh bg-ink-950 bg-parchment-texture text-parchment-100">
      <Sidebar mobileOpen={mobileOpen} onNavigate={() => setMobileOpen(false)} />
      {mobileOpen && (
        <div className="fixed inset-0 z-30 bg-black/60 lg:hidden" onClick={() => setMobileOpen(false)} />
      )}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-ink-600 bg-ink-950/90 backdrop-blur-sm px-4 py-3 lg:px-6">
          <IconButton className="lg:hidden" onClick={() => setMobileOpen((o) => !o)}>
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </IconButton>
          <div className="hidden lg:block gold-divider flex-1 opacity-0" />
          <CampaignSwitcher />
        </header>
        <main className="flex-1 p-4 lg:p-8 max-w-[1400px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
      <DiceRoller />
    </div>
  );
}
