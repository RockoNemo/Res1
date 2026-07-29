import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Dices, X, History, Trash2 } from 'lucide-react';
import { useCampaignStore, useActiveCampaign } from '@/store/useCampaignStore';
import { rollExpression, rollD20 } from '@/lib/dice';
import { IconButton } from '@/components/ui/Button';
import { clsx } from '@/lib/clsx';

const QUICK_DICE = [4, 6, 8, 10, 12, 20, 100];

export function DiceRoller() {
  const [open, setOpen] = useState(false);
  const [expr, setExpr] = useState('');
  const [lastResult, setLastResult] = useState<{ total: number; breakdown: string } | null>(null);
  const [rollKey, setRollKey] = useState(0);
  const [showHistory, setShowHistory] = useState(false);
  const [advMode, setAdvMode] = useState<'normal' | 'advantage' | 'disadvantage'>('normal');

  const campaign = useActiveCampaign();
  const addDiceRoll = useCampaignStore((s) => s.addDiceRoll);
  const clearDiceHistory = useCampaignStore((s) => s.clearDiceHistory);

  function commitRoll(total: number, breakdown: string, label?: string) {
    setLastResult({ total, breakdown });
    setRollKey((k) => k + 1);
    addDiceRoll({ expression: label ?? breakdown, result: total, breakdown, label });
  }

  function rollQuick(sides: number) {
    if (sides === 20 && advMode !== 'normal') {
      const r = rollD20(advMode, 0);
      commitRoll(r.total, r.breakdown, `d20 (${advMode})`);
      return;
    }
    const r = rollExpression(`1d${sides}`);
    if (r) commitRoll(r.total, r.breakdown, `d${sides}`);
  }

  function rollCustom() {
    if (!expr.trim()) return;
    const r = rollExpression(expr);
    if (r) commitRoll(r.total, r.breakdown, expr);
    else commitRoll(0, 'Invalid expression', expr);
  }

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="w-80 rounded-lg border border-gold-600/50 bg-ink-900 shadow-2xl shadow-black/60 overflow-hidden"
          >
            <div className="flex items-center justify-between border-b border-ink-600 px-4 py-3">
              <div className="flex items-center gap-2 text-gold-300 font-heading">
                <Dices size={17} /> Dice Roller
              </div>
              <div className="flex gap-1">
                <IconButton onClick={() => setShowHistory((h) => !h)} className={showHistory ? 'text-gold-400' : ''}>
                  <History size={15} />
                </IconButton>
                <IconButton onClick={() => setOpen(false)}><X size={15} /></IconButton>
              </div>
            </div>

            {!showHistory ? (
              <div className="p-4 space-y-3">
                <div className="flex items-center justify-center min-h-[64px]">
                  <AnimatePresence mode="wait">
                    {lastResult && (
                      <motion.div
                        key={rollKey}
                        initial={{ scale: 0.4, opacity: 0, rotate: -15 }}
                        animate={{ scale: 1, opacity: 1, rotate: 0 }}
                        transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                        className="text-center"
                      >
                        <div className="text-4xl font-heading text-gold-300 leading-none">{lastResult.total}</div>
                        <div className="text-xs text-parchment-300/50 mt-1 max-w-[260px] truncate">{lastResult.breakdown}</div>
                      </motion.div>
                    )}
                    {!lastResult && <div className="text-parchment-300/30 text-sm">Roll something!</div>}
                  </AnimatePresence>
                </div>

                <div className="grid grid-cols-4 gap-2">
                  {QUICK_DICE.map((sides) => (
                    <button
                      key={sides}
                      onClick={() => rollQuick(sides)}
                      className="rounded-md border border-ink-500 bg-ink-800 py-2 text-sm font-semibold text-parchment-100 hover:border-gold-500 hover:text-gold-300 hover:bg-ink-700 transition-colors"
                    >
                      d{sides}
                    </button>
                  ))}
                </div>

                <div className="flex gap-1.5">
                  {(['normal', 'advantage', 'disadvantage'] as const).map((m) => (
                    <button
                      key={m}
                      onClick={() => setAdvMode(m)}
                      className={clsx(
                        'flex-1 rounded px-2 py-1.5 text-xs font-medium capitalize transition-colors border',
                        advMode === m ? 'bg-gold-500/20 border-gold-500 text-gold-300' : 'border-ink-500 text-parchment-300/60 hover:bg-ink-700/50',
                      )}
                    >
                      {m === 'normal' ? 'Normal d20' : m}
                    </button>
                  ))}
                </div>

                <form
                  onSubmit={(e) => { e.preventDefault(); rollCustom(); }}
                  className="flex gap-2"
                >
                  <input
                    value={expr}
                    onChange={(e) => setExpr(e.target.value)}
                    placeholder="e.g. 2d6+3"
                    className="min-w-0 flex-1 rounded-md border border-ink-500 bg-ink-800 px-3 py-2 text-sm text-parchment-100 placeholder:text-parchment-300/30 focus:border-gold-500 focus:outline-none"
                  />
                  <button type="submit" className="rounded-md bg-gradient-to-b from-gold-400 to-gold-600 px-3.5 text-sm font-semibold text-ink-950">
                    Roll
                  </button>
                </form>
              </div>
            ) : (
              <div className="p-3">
                <div className="flex items-center justify-between px-1 pb-2">
                  <span className="text-xs uppercase tracking-wide text-parchment-300/50">Recent Rolls</span>
                  <button onClick={() => clearDiceHistory()} className="text-parchment-300/50 hover:text-blood-400">
                    <Trash2 size={13} />
                  </button>
                </div>
                <div className="max-h-72 overflow-y-auto space-y-1">
                  {(campaign?.diceHistory ?? []).length === 0 && (
                    <div className="text-center text-sm text-parchment-300/30 py-6">No rolls yet.</div>
                  )}
                  {(campaign?.diceHistory ?? []).map((r) => (
                    <div key={r.id} className="flex items-center justify-between rounded bg-ink-800/60 px-2.5 py-1.5 text-sm">
                      <div className="min-w-0">
                        <div className="text-parchment-200 truncate">{r.label ?? r.expression}</div>
                        <div className="text-[11px] text-parchment-300/40 truncate">{r.breakdown}</div>
                      </div>
                      <div className="font-heading text-gold-300 shrink-0 ml-2">{r.result}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileTap={{ scale: 0.9 }}
        onClick={() => setOpen((o) => !o)}
        className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-gold-400 to-gold-600 text-ink-950 shadow-lg shadow-black/50 border-2 border-gold-300/50 hover:brightness-110"
        aria-label="Toggle dice roller"
      >
        <Dices size={24} />
      </motion.button>
    </div>
  );
}
