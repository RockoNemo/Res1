import { useState } from 'react';
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, arrayMove } from '@dnd-kit/sortable';
import { Swords, Plus, RotateCcw, ArrowRightCircle, ArrowLeftCircle, ArrowUpDown, BookOpen, ScrollText } from 'lucide-react';
import { useActiveCampaign, useCampaignStore } from '@/store/useCampaignStore';
import { PageHeader } from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/Button';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { Input, Label, Select } from '@/components/ui/Field';
import { CombatantRow } from '@/components/combat/CombatantRow';
import { STARTER_BESTIARY } from '@/data/monsters';
import { abilityModifier, rollDie } from '@/lib/dice';
import type { ConditionTag, Monster } from '@/types';

const PALETTE = ['#e2b957', '#8a6bd8', '#c53a52', '#4ade80', '#60a5fa', '#f97316', '#f472b6'];

export function InitiativeTracker() {
  const campaign = useActiveCampaign();
  const addCombatant = useCampaignStore((s) => s.addCombatant);
  const removeCombatant = useCampaignStore((s) => s.removeCombatant);
  const updateCombatant = useCampaignStore((s) => s.updateCombatant);
  const reorderCombatants = useCampaignStore((s) => s.reorderCombatants);
  const nextTurn = useCampaignStore((s) => s.nextTurn);
  const prevTurn = useCampaignStore((s) => s.prevTurn);
  const resetCombat = useCampaignStore((s) => s.resetCombat);
  const toggleCondition = useCampaignStore((s) => s.toggleCondition);
  const sortInitiative = useCampaignStore((s) => s.sortInitiative);

  const [showAdd, setShowAdd] = useState(false);
  const [showBestiary, setShowBestiary] = useState(false);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({ name: '', isPlayer: true, initiative: 10, ac: 12, maxHp: 10 });

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  if (!campaign) return null;
  const { combat } = campaign;
  const allMonsters = [...STARTER_BESTIARY, ...campaign.customMonsters];
  const filteredMonsters = allMonsters.filter((m) => m.name.toLowerCase().includes(search.toLowerCase()));

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const ids = combat.combatants.map((c) => c.id);
    const oldIndex = ids.indexOf(String(active.id));
    const newIndex = ids.indexOf(String(over.id));
    reorderCombatants(arrayMove(ids, oldIndex, newIndex));
  }

  function submitAdd() {
    if (!form.name.trim()) return;
    addCombatant({
      name: form.name.trim(),
      isPlayer: form.isPlayer,
      initiative: form.initiative,
      ac: form.ac,
      maxHp: form.maxHp,
      hp: form.maxHp,
      tempHp: 0,
      conditions: [],
      exhaustionLevel: 0,
      deathSaves: { successes: 0, failures: 0 },
      isDead: false,
      color: PALETTE[combat.combatants.length % PALETTE.length],
    });
    setForm({ name: '', isPlayer: true, initiative: 10, ac: 12, maxHp: 10 });
    setShowAdd(false);
  }

  function addFromMonster(monster: Monster) {
    const dexMod = abilityModifier(monster.abilities.dex);
    const initiative = rollDie(20) + dexMod;
    addCombatant({
      name: monster.name,
      monsterId: monster.id,
      isPlayer: false,
      initiative,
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
      color: PALETTE[combat.combatants.length % PALETTE.length],
    });
  }

  return (
    <div>
      <PageHeader
        title="Initiative Tracker"
        subtitle="Track turn order, HP, conditions, and death saves for every encounter."
        icon={<Swords size={26} />}
        actions={
          <>
            <Button variant="secondary" icon={<ArrowUpDown size={15} />} onClick={sortInitiative}>Sort</Button>
            <Button variant="secondary" icon={<BookOpen size={15} />} onClick={() => setShowBestiary(true)}>Add Monster</Button>
            <Button variant="primary" icon={<Plus size={15} />} onClick={() => setShowAdd(true)}>Add Combatant</Button>
          </>
        }
      />

      <Card className="mb-4">
        <CardBody className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div>
              <div className="text-xs uppercase text-parchment-300/50">Round</div>
              <div className="text-3xl font-heading text-gold-300">{combat.round}</div>
            </div>
            {combat.combatants.length > 0 && (
              <div>
                <div className="text-xs uppercase text-parchment-300/50">Current Turn</div>
                <div className="text-xl font-heading text-parchment-100">{combat.combatants[combat.turnIndex]?.name ?? '—'}</div>
              </div>
            )}
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" icon={<ArrowLeftCircle size={16} />} onClick={prevTurn}>Prev</Button>
            <Button variant="primary" icon={<ArrowRightCircle size={16} />} onClick={nextTurn}>Next Turn</Button>
            <Button variant="danger" icon={<RotateCcw size={16} />} onClick={() => { if (confirm('Reset combat and remove all combatants?')) resetCombat(); }}>Reset</Button>
          </div>
        </CardBody>
      </Card>

      <div className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-2.5">
          {combat.combatants.length === 0 && (
            <Card><CardBody className="text-center py-10 text-parchment-300/40">No combatants yet. Add PCs or monsters to begin.</CardBody></Card>
          )}
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={combat.combatants.map((c) => c.id)} strategy={verticalListSortingStrategy}>
              {combat.combatants.map((c, idx) => (
                <CombatantRow
                  key={c.id}
                  combatant={c}
                  isActive={idx === combat.turnIndex && combat.active}
                  onUpdate={(patch) => updateCombatant(c.id, patch)}
                  onRemove={() => removeCombatant(c.id)}
                  onToggleCondition={(cond: ConditionTag) => toggleCondition(c.id, cond)}
                />
              ))}
            </SortableContext>
          </DndContext>
        </div>

        <Card className="h-fit">
          <CardHeader title="Combat Log" icon={<ScrollText size={18} />} />
          <CardBody className="max-h-[500px] overflow-y-auto space-y-1.5">
            {combat.log.length === 0 && <p className="text-sm text-parchment-300/40">Turn changes and notable events will appear here.</p>}
            {combat.log.map((entry) => (
              <div key={entry.id} className="text-xs text-parchment-300/70 border-b border-ink-700 pb-1.5">{entry.text}</div>
            ))}
          </CardBody>
        </Card>
      </div>

      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Add Combatant">
        <div className="space-y-3">
          <div>
            <Label>Name</Label>
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Thorin, Guard #2" autoFocus />
          </div>
          <div>
            <Label>Type</Label>
            <Select value={form.isPlayer ? 'pc' : 'monster'} onChange={(e) => setForm({ ...form, isPlayer: e.target.value === 'pc' })}>
              <option value="pc">Player Character</option>
              <option value="monster">Monster / NPC</option>
            </Select>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <Label>Initiative</Label>
              <Input type="number" value={form.initiative} onChange={(e) => setForm({ ...form, initiative: parseInt(e.target.value, 10) || 0 })} />
            </div>
            <div>
              <Label>AC</Label>
              <Input type="number" value={form.ac} onChange={(e) => setForm({ ...form, ac: parseInt(e.target.value, 10) || 0 })} />
            </div>
            <div>
              <Label>Max HP</Label>
              <Input type="number" value={form.maxHp} onChange={(e) => setForm({ ...form, maxHp: parseInt(e.target.value, 10) || 0 })} />
            </div>
          </div>
          <Button variant="primary" className="w-full" onClick={submitAdd}>Add to Initiative</Button>
        </div>
      </Modal>

      <Modal open={showBestiary} onClose={() => setShowBestiary(false)} title="Add Monster to Combat" wide>
        <Input placeholder="Search monsters..." value={search} onChange={(e) => setSearch(e.target.value)} className="mb-3" />
        <div className="grid sm:grid-cols-2 gap-2 max-h-[50vh] overflow-y-auto">
          {filteredMonsters.map((m) => (
            <button
              key={m.id}
              onClick={() => addFromMonster(m)}
              className="flex items-center justify-between rounded-md border border-ink-600 bg-ink-800/50 px-3 py-2.5 text-left hover:border-gold-500/60 hover:bg-ink-700/50 transition-colors"
            >
              <div>
                <div className="text-parchment-100 font-medium">{m.name}</div>
                <div className="text-xs text-parchment-300/50">CR {m.cr} · AC {m.ac} · {m.hp} HP</div>
              </div>
              <Plus size={16} className="text-gold-400 shrink-0" />
            </button>
          ))}
        </div>
      </Modal>
    </div>
  );
}
