import { useMemo, useState } from 'react';
import { BookOpen, Plus, Search, Trash2, Download, Upload } from 'lucide-react';
import { useActiveCampaign, useCampaignStore } from '@/store/useCampaignStore';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardBody } from '@/components/ui/Card';
import { Button, IconButton } from '@/components/ui/Button';
import { Input, Label, Select, Textarea } from '@/components/ui/Field';
import { Modal } from '@/components/ui/Modal';
import { Badge } from '@/components/ui/Badge';
import { StatBlock } from '@/components/bestiary/StatBlock';
import { STARTER_BESTIARY } from '@/data/monsters';
import type { Monster, CreatureSize } from '@/types';

const SIZES: CreatureSize[] = ['Tiny', 'Small', 'Medium', 'Large', 'Huge', 'Gargantuan'];

const emptyForm = {
  name: '', size: 'Medium' as CreatureSize, type: 'Humanoid', alignment: 'Neutral',
  ac: 12, hp: 10, hitDice: '2d8', speed: '30 ft.',
  str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10,
  senses: 'passive Perception 10', languages: 'Common', cr: 1, xp: 200,
  actionsText: '',
};

export function Bestiary() {
  const campaign = useActiveCampaign();
  const addCustomMonster = useCampaignStore((s) => s.addCustomMonster);
  const removeCustomMonster = useCampaignStore((s) => s.removeCustomMonster);

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [selected, setSelected] = useState<Monster | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const allMonsters = useMemo(() => [...(campaign?.customMonsters ?? []), ...STARTER_BESTIARY], [campaign]);
  const types = useMemo(() => ['All', ...Array.from(new Set(allMonsters.map((m) => m.type)))], [allMonsters]);

  const filtered = allMonsters
    .filter((m) => m.name.toLowerCase().includes(search.toLowerCase()))
    .filter((m) => typeFilter === 'All' || m.type === typeFilter)
    .sort((a, b) => a.cr - b.cr);

  function createMonster() {
    if (!form.name.trim()) return;
    const actions = form.actionsText
      .split('\n')
      .filter((l) => l.trim())
      .map((line) => {
        const [name, ...rest] = line.split(':');
        return { name: name.trim(), desc: rest.join(':').trim() || name.trim() };
      });
    const monster: Omit<Monster, 'id'> = {
      name: form.name.trim(), size: form.size, type: form.type, alignment: form.alignment,
      ac: form.ac, hp: form.hp, hitDice: form.hitDice, speed: form.speed,
      abilities: { str: form.str, dex: form.dex, con: form.con, int: form.int, wis: form.wis, cha: form.cha },
      senses: form.senses, languages: form.languages, cr: form.cr, xp: form.xp,
      actions,
    };
    addCustomMonster(monster);
    setForm(emptyForm);
    setShowCreate(false);
  }

  function exportBestiary() {
    const blob = new Blob([JSON.stringify(campaign?.customMonsters ?? [], null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${campaign?.name ?? 'campaign'}-custom-monsters.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function importBestiary(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    file.text().then((text) => {
      try {
        const parsed: Monster[] = JSON.parse(text);
        parsed.forEach((m) => addCustomMonster(m));
      } catch {
        alert('Invalid JSON file.');
      }
    });
    e.target.value = '';
  }

  return (
    <div>
      <PageHeader
        title="Bestiary"
        subtitle="Browse the starter monster library or add your own creations."
        icon={<BookOpen size={26} />}
        actions={
          <>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-ink-500 bg-ink-700 px-3.5 py-2 text-sm text-parchment-100 hover:bg-ink-600 transition-colors">
              <Upload size={15} />
              Import
              <input type="file" accept="application/json" className="hidden" onChange={importBestiary} />
            </label>
            <Button variant="secondary" icon={<Download size={15} />} onClick={exportBestiary}>Export</Button>
            <Button variant="primary" icon={<Plus size={15} />} onClick={() => setShowCreate(true)}>New Monster</Button>
          </>
        }
      />

      <div className="flex flex-wrap gap-3 mb-4">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-parchment-300/40" />
          <Input className="pl-8" placeholder="Search monsters..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Select className="w-auto" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
          {types.map((t) => <option key={t} value={t}>{t}</option>)}
        </Select>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
        {filtered.map((m) => (
          <Card key={m.id} className="hover:border-gold-500/60 transition-colors cursor-pointer group" >
            <CardBody onClick={() => setSelected(m)}>
              <div className="flex items-center justify-between">
                <h3 className="font-heading text-parchment-100 group-hover:text-gold-300 truncate">{m.name}</h3>
                {m.custom && (
                  <IconButton
                    onClick={(e) => { e.stopPropagation(); removeCustomMonster(m.id); }}
                    className="text-parchment-300/30 hover:text-blood-400 p-1"
                  >
                    <Trash2 size={13} />
                  </IconButton>
                )}
              </div>
              <p className="text-xs text-parchment-300/50 mt-0.5">{m.size} {m.type}</p>
              <div className="flex gap-1.5 mt-2">
                <Badge tone="gold">CR {m.cr}</Badge>
                <Badge tone="blood">AC {m.ac}</Badge>
                <Badge tone="neutral">{m.hp} HP</Badge>
              </div>
            </CardBody>
          </Card>
        ))}
        {filtered.length === 0 && <p className="text-parchment-300/40 col-span-full text-center py-10">No monsters match your search.</p>}
      </div>

      <Modal open={!!selected} onClose={() => setSelected(null)} title="Stat Block" wide>
        {selected && <StatBlock monster={selected} />}
      </Modal>

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Create Custom Monster" wide>
        <div className="grid sm:grid-cols-2 gap-3">
          <div><Label>Name</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
          <div><Label>Type</Label><Input value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} /></div>
          <div>
            <Label>Size</Label>
            <Select value={form.size} onChange={(e) => setForm({ ...form, size: e.target.value as CreatureSize })}>
              {SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
            </Select>
          </div>
          <div><Label>Alignment</Label><Input value={form.alignment} onChange={(e) => setForm({ ...form, alignment: e.target.value })} /></div>
          <div><Label>Armor Class</Label><Input type="number" value={form.ac} onChange={(e) => setForm({ ...form, ac: +e.target.value })} /></div>
          <div><Label>Hit Points</Label><Input type="number" value={form.hp} onChange={(e) => setForm({ ...form, hp: +e.target.value })} /></div>
          <div><Label>Hit Dice</Label><Input value={form.hitDice} onChange={(e) => setForm({ ...form, hitDice: e.target.value })} /></div>
          <div><Label>Speed</Label><Input value={form.speed} onChange={(e) => setForm({ ...form, speed: e.target.value })} /></div>
          <div><Label>Challenge Rating</Label><Input type="number" step={0.125} value={form.cr} onChange={(e) => setForm({ ...form, cr: +e.target.value })} /></div>
          <div><Label>XP</Label><Input type="number" value={form.xp} onChange={(e) => setForm({ ...form, xp: +e.target.value })} /></div>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mt-3">
          {(['str', 'dex', 'con', 'int', 'wis', 'cha'] as const).map((a) => (
            <div key={a}><Label>{a.toUpperCase()}</Label><Input type="number" value={form[a]} onChange={(e) => setForm({ ...form, [a]: +e.target.value })} /></div>
          ))}
        </div>
        <div className="grid sm:grid-cols-2 gap-3 mt-3">
          <div><Label>Senses</Label><Input value={form.senses} onChange={(e) => setForm({ ...form, senses: e.target.value })} /></div>
          <div><Label>Languages</Label><Input value={form.languages} onChange={(e) => setForm({ ...form, languages: e.target.value })} /></div>
        </div>
        <div className="mt-3">
          <Label>Actions (one per line: "Name: description")</Label>
          <Textarea rows={4} value={form.actionsText} onChange={(e) => setForm({ ...form, actionsText: e.target.value })} placeholder={'Bite: Melee Weapon Attack: +5 to hit. Hit: 8 (2d6+1) piercing damage.'} />
        </div>
        <Button variant="primary" className="w-full mt-4" onClick={createMonster}>Save Monster</Button>
      </Modal>
    </div>
  );
}
