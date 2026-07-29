import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Target, Plus, Minus, Trash2, Swords, Users } from 'lucide-react';
import { useActiveCampaign, useCampaignStore } from '@/store/useCampaignStore';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Button, IconButton } from '@/components/ui/Button';
import { Input } from '@/components/ui/Field';
import { Badge } from '@/components/ui/Badge';
import { STARTER_BESTIARY } from '@/data/monsters';
import { XP_THRESHOLDS, encounterMultiplier, classifyDifficulty, type Difficulty } from '@/data/xpThresholds';
import { abilityModifier, rollDie } from '@/lib/dice';

const DIFFICULTY_TONE: Record<Difficulty, 'neutral' | 'green' | 'gold' | 'blood'> = {
  Trivial: 'neutral', Easy: 'green', Medium: 'gold', Hard: 'blood', Deadly: 'blood',
};

interface EncounterEntry { monsterId: string; count: number }

export function EncounterBuilder() {
  const campaign = useActiveCampaign();
  const addCombatant = useCampaignStore((s) => s.addCombatant);
  const navigate = useNavigate();

  const [partyLevels, setPartyLevels] = useState<number[]>([3, 3, 3, 3]);
  const [entries, setEntries] = useState<EncounterEntry[]>([]);
  const [search, setSearch] = useState('');

  const allMonsters = useMemo(() => [...STARTER_BESTIARY, ...(campaign?.customMonsters ?? [])], [campaign]);
  const monsterById = useMemo(() => new Map(allMonsters.map((m) => [m.id, m])), [allMonsters]);
  const filtered = allMonsters.filter((m) => m.name.toLowerCase().includes(search.toLowerCase()));

  const totalXp = entries.reduce((sum, e) => sum + (monsterById.get(e.monsterId)?.xp ?? 0) * e.count, 0);
  const monsterCount = entries.reduce((sum, e) => sum + e.count, 0);
  const multiplier = encounterMultiplier(monsterCount, partyLevels.length);
  const adjustedXp = Math.round(totalXp * multiplier);

  const partyThresholds = partyLevels.reduce(
    (acc, lvl) => {
      const t = XP_THRESHOLDS[Math.min(20, Math.max(1, lvl))];
      acc.easy += t.easy; acc.medium += t.medium; acc.hard += t.hard; acc.deadly += t.deadly;
      return acc;
    },
    { easy: 0, medium: 0, hard: 0, deadly: 0 },
  );
  const difficulty = monsterCount > 0 ? classifyDifficulty(adjustedXp, partyThresholds) : 'Trivial';

  function addMonster(id: string) {
    setEntries((prev) => {
      const existing = prev.find((e) => e.monsterId === id);
      if (existing) return prev.map((e) => (e.monsterId === id ? { ...e, count: e.count + 1 } : e));
      return [...prev, { monsterId: id, count: 1 }];
    });
  }
  function changeCount(id: string, delta: number) {
    setEntries((prev) => prev.map((e) => (e.monsterId === id ? { ...e, count: Math.max(1, e.count + delta) } : e)).filter((e) => e.count > 0));
  }
  function removeEntry(id: string) {
    setEntries((prev) => prev.filter((e) => e.monsterId !== id));
  }

  function sendToTracker() {
    entries.forEach((entry) => {
      const monster = monsterById.get(entry.monsterId);
      if (!monster) return;
      for (let i = 0; i < entry.count; i++) {
        const dexMod = abilityModifier(monster.abilities.dex);
        addCombatant({
          name: entry.count > 1 ? `${monster.name} ${i + 1}` : monster.name,
          monsterId: monster.id,
          isPlayer: false,
          initiative: rollDie(20) + dexMod,
          ac: monster.ac,
          maxHp: monster.hp,
          hp: monster.hp,
          tempHp: 0,
          conditions: [],
          exhaustionLevel: 0,
          deathSaves: { successes: 0, failures: 0 },
          isDead: false,
          legendaryActionsMax: monster.legendaryActions?.length ? 3 : undefined,
          legendaryActionsLeft: monster.legendaryActions?.length ? 3 : undefined,
          color: '#e2b957',
        });
      }
    });
    navigate('/initiative');
  }

  return (
    <div>
      <PageHeader
        title="Encounter Builder"
        subtitle="Balance encounters against your party using standard XP-budget guidelines."
        icon={<Target size={26} />}
        actions={<Button variant="primary" icon={<Swords size={15} />} disabled={monsterCount === 0} onClick={sendToTracker}>Send to Initiative Tracker</Button>}
      />

      <div className="grid lg:grid-cols-3 gap-4">
        <Card>
          <CardHeader title="Party" icon={<Users size={18} />} subtitle="Set each character's level" />
          <CardBody className="space-y-2">
            {partyLevels.map((lvl, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <span className="text-sm text-parchment-300/60 w-16">PC {idx + 1}</span>
                <Input type="number" min={1} max={20} value={lvl} onChange={(e) => {
                  const v = parseInt(e.target.value, 10) || 1;
                  setPartyLevels((prev) => prev.map((p, i) => (i === idx ? v : p)));
                }} />
                <IconButton onClick={() => setPartyLevels((prev) => prev.filter((_, i) => i !== idx))} className="text-parchment-300/40 hover:text-blood-400">
                  <Trash2 size={14} />
                </IconButton>
              </div>
            ))}
            <Button variant="secondary" size="sm" icon={<Plus size={14} />} onClick={() => setPartyLevels((prev) => [...prev, 3])}>Add Character</Button>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Difficulty" icon={<Target size={18} />} />
          <CardBody>
            <div className="text-center py-2">
              <Badge tone={DIFFICULTY_TONE[difficulty]} className="text-sm px-3 py-1">{difficulty}</Badge>
              <div className="mt-3 text-3xl font-heading text-gold-300">{adjustedXp.toLocaleString()} XP</div>
              <div className="text-xs text-parchment-300/50">adjusted ({totalXp.toLocaleString()} base × {multiplier})</div>
            </div>
            <div className="mt-3 grid grid-cols-4 gap-1.5 text-center text-xs">
              <div className="rounded bg-ink-800/60 py-1.5"><div className="text-parchment-300/50">Easy</div><div className="text-emerald-400 font-medium">{partyThresholds.easy}</div></div>
              <div className="rounded bg-ink-800/60 py-1.5"><div className="text-parchment-300/50">Medium</div><div className="text-gold-400 font-medium">{partyThresholds.medium}</div></div>
              <div className="rounded bg-ink-800/60 py-1.5"><div className="text-parchment-300/50">Hard</div><div className="text-orange-400 font-medium">{partyThresholds.hard}</div></div>
              <div className="rounded bg-ink-800/60 py-1.5"><div className="text-parchment-300/50">Deadly</div><div className="text-blood-400 font-medium">{partyThresholds.deadly}</div></div>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Selected Monsters" icon={<Swords size={18} />} subtitle={`${monsterCount} total`} />
          <CardBody className="space-y-1.5 max-h-64 overflow-y-auto">
            {entries.length === 0 && <p className="text-sm text-parchment-300/40">No monsters added yet.</p>}
            {entries.map((e) => {
              const m = monsterById.get(e.monsterId);
              if (!m) return null;
              return (
                <div key={e.monsterId} className="flex items-center justify-between bg-ink-800/50 rounded px-2.5 py-1.5">
                  <div className="min-w-0">
                    <div className="text-sm text-parchment-100 truncate">{m.name}</div>
                    <div className="text-[11px] text-parchment-300/50">CR {m.cr} · {m.xp} XP each</div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <IconButton onClick={() => changeCount(e.monsterId, -1)} className="p-1"><Minus size={13} /></IconButton>
                    <span className="w-5 text-center text-sm">{e.count}</span>
                    <IconButton onClick={() => changeCount(e.monsterId, 1)} className="p-1"><Plus size={13} /></IconButton>
                    <IconButton onClick={() => removeEntry(e.monsterId)} className="p-1 text-parchment-300/40 hover:text-blood-400"><Trash2 size={13} /></IconButton>
                  </div>
                </div>
              );
            })}
          </CardBody>
        </Card>
      </div>

      <Card className="mt-4">
        <CardHeader title="Monster Library" subtitle="Click to add to the encounter" />
        <CardBody>
          <Input placeholder="Search monsters..." value={search} onChange={(e) => setSearch(e.target.value)} className="mb-3 max-w-sm" />
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {filtered.map((m) => (
              <button
                key={m.id}
                onClick={() => addMonster(m.id)}
                className="flex items-center justify-between rounded-md border border-ink-600 bg-ink-800/40 px-3 py-2.5 text-left hover:border-gold-500/60 hover:bg-ink-700/50 transition-colors"
              >
                <div className="min-w-0">
                  <div className="text-parchment-100 text-sm font-medium truncate">{m.name}</div>
                  <div className="text-[11px] text-parchment-300/50">CR {m.cr} · {m.xp} XP</div>
                </div>
                <Plus size={15} className="text-gold-400 shrink-0" />
              </button>
            ))}
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
