import { useState } from 'react';
import { Gem, Dices, Coins, Sparkles } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Field';
import { Badge } from '@/components/ui/Badge';
import { rollIndividualTreasure, rollHoard, type TreasureHaul, type CoinResult } from '@/data/lootTables';

const HOARD_TIERS = [
  { value: 'low', label: 'CR 0–4 (Low)' },
  { value: 'mid', label: 'CR 5–10 (Mid)' },
  { value: 'high', label: 'CR 11–16 (High)' },
  { value: 'epic', label: 'CR 17+ (Epic)' },
] as const;

function CoinRow({ coins }: { coins: CoinResult }) {
  const entries = [
    { label: 'PP', value: coins.pp, color: 'text-parchment-100' },
    { label: 'GP', value: coins.gp, color: 'text-gold-300' },
    { label: 'EP', value: coins.ep, color: 'text-parchment-200' },
    { label: 'SP', value: coins.sp, color: 'text-parchment-300' },
    { label: 'CP', value: coins.cp, color: 'text-orange-400' },
  ].filter((e) => e.value > 0);
  if (entries.length === 0) return <p className="text-sm text-parchment-300/40">No coins.</p>;
  return (
    <div className="flex flex-wrap gap-2">
      {entries.map((e) => (
        <div key={e.label} className="rounded bg-ink-800/60 px-3 py-1.5 text-center">
          <div className={`font-heading text-lg ${e.color}`}>{e.value.toLocaleString()}</div>
          <div className="text-[10px] text-parchment-300/50">{e.label}</div>
        </div>
      ))}
    </div>
  );
}

export function LootGenerator() {
  const [tier, setTier] = useState<(typeof HOARD_TIERS)[number]['value']>('low');
  const [cr, setCr] = useState(3);
  const [hoard, setHoard] = useState<TreasureHaul | null>(null);
  const [individual, setIndividual] = useState<CoinResult | null>(null);

  return (
    <div>
      <PageHeader title="Loot & Treasure Generator" subtitle="Roll individual coin drops or full treasure hoards, complete with gems, art, and magic items." icon={<Gem size={26} />} />

      <div className="grid lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader title="Individual Treasure" icon={<Coins size={18} />} subtitle="Roll for a single creature's pocket change" />
          <CardBody>
            <div className="flex items-end gap-3 mb-4">
              <div className="flex-1">
                <label className="text-xs uppercase text-parchment-300/50">Creature CR</label>
                <input
                  type="range" min={0} max={20} value={cr}
                  onChange={(e) => setCr(+e.target.value)}
                  className="w-full accent-gold-500"
                />
              </div>
              <span className="font-heading text-gold-300 text-lg w-10 text-right">{cr}</span>
            </div>
            <Button variant="primary" icon={<Dices size={15} />} onClick={() => setIndividual(rollIndividualTreasure(cr))} className="mb-4">
              Roll Individual Treasure
            </Button>
            {individual && <CoinRow coins={individual} />}
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Treasure Hoard" icon={<Sparkles size={18} />} subtitle="Roll a full hoard for a lair or vault" />
          <CardBody>
            <div className="flex items-end gap-3 mb-4">
              <Select value={tier} onChange={(e) => setTier(e.target.value as typeof tier)} className="flex-1">
                {HOARD_TIERS.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
              </Select>
              <Button variant="primary" icon={<Dices size={15} />} onClick={() => setHoard(rollHoard(tier))}>Roll Hoard</Button>
            </div>
            {hoard && (
              <div className="space-y-3">
                <CoinRow coins={hoard.coins} />
                {hoard.gems.length > 0 && (
                  <div>
                    <div className="text-xs uppercase text-parchment-300/50 mb-1">Gems</div>
                    <div className="flex flex-wrap gap-1.5">{hoard.gems.map((g, i) => <Badge key={i} tone="arcane">{g}</Badge>)}</div>
                  </div>
                )}
                {hoard.art.length > 0 && (
                  <div>
                    <div className="text-xs uppercase text-parchment-300/50 mb-1">Art Objects</div>
                    <div className="flex flex-wrap gap-1.5">{hoard.art.map((a, i) => <Badge key={i} tone="gold">{a}</Badge>)}</div>
                  </div>
                )}
                {hoard.magicItems.length > 0 && (
                  <div>
                    <div className="text-xs uppercase text-parchment-300/50 mb-1">Magic Items</div>
                    <div className="flex flex-wrap gap-1.5">{hoard.magicItems.map((m, i) => <Badge key={i} tone="blood">✨ {m}</Badge>)}</div>
                  </div>
                )}
                {hoard.gems.length === 0 && hoard.art.length === 0 && hoard.magicItems.length === 0 && (
                  <p className="text-sm text-parchment-300/40">Just coin this time — no gems, art, or magic items.</p>
                )}
              </div>
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
