import { useState } from 'react';
import { ChevronDown, Plus, Check, ScrollText } from 'lucide-react';
import { useCampaignStore, useActiveCampaign } from '@/store/useCampaignStore';
import { AnimatePresence, motion } from 'framer-motion';

export function CampaignSwitcher() {
  const [open, setOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState('');
  const campaigns = useCampaignStore((s) => s.campaigns);
  const setActiveCampaign = useCampaignStore((s) => s.setActiveCampaign);
  const createCampaign = useCampaignStore((s) => s.createCampaign);
  const active = useActiveCampaign();

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 rounded-md border border-ink-500 bg-ink-800 px-3 py-2 text-sm text-parchment-100 hover:border-gold-500/60 transition-colors max-w-[220px]"
      >
        <ScrollText size={15} className="text-gold-400 shrink-0" />
        <span className="truncate">{active?.name ?? 'No Campaign'}</span>
        <ChevronDown size={14} className="shrink-0 opacity-60" />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.12 }}
            className="absolute right-0 z-30 mt-2 w-72 rounded-md border border-gold-600/40 bg-ink-850 shadow-xl shadow-black/50 p-2"
          >
            <div className="max-h-64 overflow-y-auto">
              {campaigns.map((c) => (
                <button
                  key={c.id}
                  onClick={() => { setActiveCampaign(c.id); setOpen(false); }}
                  className="flex w-full items-center justify-between gap-2 rounded px-2.5 py-2 text-left text-sm hover:bg-ink-700/60"
                >
                  <span className="truncate text-parchment-100">{c.name}</span>
                  {active?.id === c.id && <Check size={14} className="text-gold-400 shrink-0" />}
                </button>
              ))}
            </div>
            <div className="mt-1 border-t border-ink-600 pt-2">
              {creating ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!name.trim()) return;
                    createCampaign(name.trim());
                    setName('');
                    setCreating(false);
                    setOpen(false);
                  }}
                  className="flex gap-1.5 px-1"
                >
                  <input
                    autoFocus
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Campaign name..."
                    className="min-w-0 flex-1 rounded border border-ink-500 bg-ink-800 px-2 py-1.5 text-sm text-parchment-100 focus:border-gold-500 focus:outline-none"
                  />
                  <button type="submit" className="rounded bg-gold-500 px-2.5 text-xs font-semibold text-ink-950">Add</button>
                </form>
              ) : (
                <button
                  onClick={() => setCreating(true)}
                  className="flex w-full items-center gap-2 rounded px-2.5 py-2 text-sm text-gold-300 hover:bg-ink-700/60"
                >
                  <Plus size={14} /> New Campaign
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
