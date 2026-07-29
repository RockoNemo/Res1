import { useState } from 'react';
import { Users, RefreshCw, Save, Trash2, Search } from 'lucide-react';
import { useActiveCampaign, useCampaignStore } from '@/store/useCampaignStore';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Button, IconButton } from '@/components/ui/Button';
import { Input, Select, Textarea } from '@/components/ui/Field';
import { Badge } from '@/components/ui/Badge';
import {
  FIRST_NAMES, SURNAMES, NPC_OCCUPATIONS, NPC_TRAITS, NPC_IDEALS, NPC_BONDS,
  NPC_FLAWS, NPC_VOICES, NPC_SECRETS, RACES,
} from '@/data/randomTables';
import { pick } from '@/lib/random';
import type { NPC } from '@/types';

type Draft = Omit<NPC, 'id' | 'createdAt' | 'tags'> & { tags: string };

function raceKeyFor(race: string): keyof typeof FIRST_NAMES {
  const key = race.toLowerCase();
  if (key.includes('elf') && !key.includes('half')) return 'elf';
  if (key.includes('dwarf')) return 'dwarf';
  if (key.includes('halfling') || key.includes('gnome')) return 'halfling';
  if (key.includes('orc')) return 'orc';
  if (key.includes('tiefling')) return 'tiefling';
  return 'human';
}

function generateDraft(): Draft {
  const race = pick(RACES);
  const nameKey = raceKeyFor(race);
  const name = `${pick(FIRST_NAMES[nameKey])} ${pick(SURNAMES)}`;
  return {
    name, race, occupation: pick(NPC_OCCUPATIONS),
    personalityTrait: pick(NPC_TRAITS), ideal: pick(NPC_IDEALS), bond: pick(NPC_BONDS),
    flaw: pick(NPC_FLAWS), voice: pick(NPC_VOICES), secret: pick(NPC_SECRETS),
    motivation: pick(NPC_IDEALS), quirk: pick(NPC_TRAITS),
    attitude: pick(['Friendly', 'Neutral', 'Hostile', 'Unknown'] as const),
    location: '', notes: '', tags: '',
  };
}

const FIELD_REGENERATORS: Record<string, (d: Draft) => Partial<Draft>> = {
  name: (d) => ({ name: `${pick(FIRST_NAMES[raceKeyFor(d.race)])} ${pick(SURNAMES)}` }),
  race: () => { const race = pick(RACES); return { race, name: `${pick(FIRST_NAMES[raceKeyFor(race)])} ${pick(SURNAMES)}` }; },
  occupation: () => ({ occupation: pick(NPC_OCCUPATIONS) }),
  personalityTrait: () => ({ personalityTrait: pick(NPC_TRAITS) }),
  ideal: () => ({ ideal: pick(NPC_IDEALS) }),
  bond: () => ({ bond: pick(NPC_BONDS) }),
  flaw: () => ({ flaw: pick(NPC_FLAWS) }),
  voice: () => ({ voice: pick(NPC_VOICES) }),
  secret: () => ({ secret: pick(NPC_SECRETS) }),
  quirk: () => ({ quirk: pick(NPC_TRAITS) }),
};

function FieldRow({ label, value, onChange, onReroll }: { label: string; value: string; onChange: (v: string) => void; onReroll: () => void }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs font-semibold uppercase tracking-wide text-parchment-300/70">{label}</span>
        <IconButton onClick={onReroll} className="p-1 text-gold-400/70 hover:text-gold-300"><RefreshCw size={12} /></IconButton>
      </div>
      <Textarea rows={2} value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

export function NpcGenerator() {
  const campaign = useActiveCampaign();
  const addNpc = useCampaignStore((s) => s.addNpc);
  const removeNpc = useCampaignStore((s) => s.removeNpc);
  const [draft, setDraft] = useState<Draft>(generateDraft());
  const [search, setSearch] = useState('');

  function reroll(field: keyof typeof FIELD_REGENERATORS) {
    setDraft((prev) => ({ ...prev, ...FIELD_REGENERATORS[field](prev) }));
  }

  function saveNpc() {
    if (!draft.name.trim()) return;
    addNpc({
      ...draft,
      tags: draft.tags.split(',').map((t) => t.trim()).filter(Boolean),
    });
    setDraft(generateDraft());
  }

  const roster = (campaign?.npcs ?? []).filter((n) => n.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div>
      <PageHeader title="NPC Generator" subtitle="Conjure a fully-fleshed NPC in one click, tweak the details, then save to your roster." icon={<Users size={26} />} />

      <div className="grid lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader
            title="Generator"
            right={<Button size="sm" icon={<RefreshCw size={14} />} onClick={() => setDraft(generateDraft())}>Reroll All</Button>}
          />
          <CardBody className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <FieldRow label="Name" value={draft.name} onChange={(v) => setDraft({ ...draft, name: v })} onReroll={() => reroll('name')} />
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-semibold uppercase tracking-wide text-parchment-300/70">Race</span>
                  <IconButton onClick={() => reroll('race')} className="p-1 text-gold-400/70 hover:text-gold-300"><RefreshCw size={12} /></IconButton>
                </div>
                <Select value={draft.race} onChange={(e) => setDraft({ ...draft, race: e.target.value })}>
                  {RACES.map((r) => <option key={r} value={r}>{r}</option>)}
                </Select>
              </div>
            </div>
            <FieldRow label="Occupation" value={draft.occupation} onChange={(v) => setDraft({ ...draft, occupation: v })} onReroll={() => reroll('occupation')} />
            <FieldRow label="Personality Trait" value={draft.personalityTrait} onChange={(v) => setDraft({ ...draft, personalityTrait: v })} onReroll={() => reroll('personalityTrait')} />
            <FieldRow label="Ideal" value={draft.ideal} onChange={(v) => setDraft({ ...draft, ideal: v })} onReroll={() => reroll('ideal')} />
            <FieldRow label="Bond" value={draft.bond} onChange={(v) => setDraft({ ...draft, bond: v })} onReroll={() => reroll('bond')} />
            <FieldRow label="Flaw" value={draft.flaw} onChange={(v) => setDraft({ ...draft, flaw: v })} onReroll={() => reroll('flaw')} />
            <FieldRow label="Voice / Mannerism" value={draft.voice} onChange={(v) => setDraft({ ...draft, voice: v })} onReroll={() => reroll('voice')} />
            <FieldRow label="Secret" value={draft.secret} onChange={(v) => setDraft({ ...draft, secret: v })} onReroll={() => reroll('secret')} />
            <FieldRow label="Quirk" value={draft.quirk} onChange={(v) => setDraft({ ...draft, quirk: v })} onReroll={() => reroll('quirk')} />
            <div className="grid grid-cols-2 gap-3">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wide text-parchment-300/70">Attitude</span>
                <Select value={draft.attitude} onChange={(e) => setDraft({ ...draft, attitude: e.target.value as NPC['attitude'] })} className="mt-1">
                  {['Friendly', 'Neutral', 'Hostile', 'Unknown'].map((a) => <option key={a} value={a}>{a}</option>)}
                </Select>
              </div>
              <div>
                <span className="text-xs font-semibold uppercase tracking-wide text-parchment-300/70">Location</span>
                <Input value={draft.location} onChange={(e) => setDraft({ ...draft, location: e.target.value })} className="mt-1" placeholder="Where found..." />
              </div>
            </div>
            <div>
              <span className="text-xs font-semibold uppercase tracking-wide text-parchment-300/70">Tags (comma separated)</span>
              <Input value={draft.tags} onChange={(e) => setDraft({ ...draft, tags: e.target.value })} className="mt-1" placeholder="quest-giver, tavern, act-1" />
            </div>
            <Button variant="primary" className="w-full" icon={<Save size={15} />} onClick={saveNpc}>Save to Roster</Button>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="NPC Roster" subtitle={`${campaign?.npcs.length ?? 0} saved`} />
          <CardBody>
            <div className="relative mb-3">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-parchment-300/40" />
              <Input className="pl-8" placeholder="Search roster..." value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <div className="space-y-2 max-h-[600px] overflow-y-auto">
              {roster.length === 0 && <p className="text-sm text-parchment-300/40 text-center py-6">No NPCs saved yet.</p>}
              {roster.map((n) => (
                <div key={n.id} className="rounded-md border border-ink-600 bg-ink-800/40 p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-heading text-parchment-100">{n.name}</div>
                      <div className="text-xs text-parchment-300/50">{n.race} · {n.occupation}{n.location ? ` · ${n.location}` : ''}</div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <Badge tone={n.attitude === 'Friendly' ? 'green' : n.attitude === 'Hostile' ? 'blood' : 'neutral'}>{n.attitude}</Badge>
                      <IconButton onClick={() => removeNpc(n.id)} className="p-1 text-parchment-300/40 hover:text-blood-400"><Trash2 size={13} /></IconButton>
                    </div>
                  </div>
                  <p className="text-xs text-parchment-300/70 mt-1.5"><span className="text-gold-400">Trait:</span> {n.personalityTrait}</p>
                  <p className="text-xs text-parchment-300/70"><span className="text-gold-400">Secret:</span> {n.secret}</p>
                  {n.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {n.tags.map((t) => <Badge key={t} tone="arcane">{t}</Badge>)}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
