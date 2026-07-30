import { RefreshCw, Trash2 } from 'lucide-react';
import { IconButton } from '@/components/ui/Button';
import { Input, Select, Textarea } from '@/components/ui/Field';
import { PC_CLASSES, RACE_POOL } from '@/data/partyArchetypes';
import type { AiPartyCharacter } from '@/types';

export function PartyRosterCard({
  character, onChange, onReroll, onRemove,
}: {
  character: AiPartyCharacter;
  onChange: (patch: Partial<AiPartyCharacter>) => void;
  onReroll: () => void;
  onRemove: () => void;
}) {
  return (
    <div className="rounded-md border border-ink-600 bg-ink-800/40 p-3 space-y-2" style={{ borderLeftColor: character.color, borderLeftWidth: 3 }}>
      <div className="flex items-center gap-2">
        <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: character.color }} />
        <Input
          value={character.name}
          onChange={(e) => onChange({ name: e.target.value })}
          className="flex-1 font-heading"
          placeholder="Character name"
        />
        <IconButton onClick={onReroll} className="p-1.5 text-gold-400/70 hover:text-gold-300" title="Reroll flavor"><RefreshCw size={13} /></IconButton>
        <IconButton onClick={onRemove} className="p-1.5 text-parchment-300/40 hover:text-blood-400" title="Remove seat"><Trash2 size={13} /></IconButton>
      </div>
      <div className="grid grid-cols-3 gap-2">
        <Select value={character.race} onChange={(e) => onChange({ race: e.target.value })}>
          {RACE_POOL.map((r) => <option key={r} value={r}>{r}</option>)}
        </Select>
        <Select value={character.class} onChange={(e) => onChange({ class: e.target.value })}>
          {PC_CLASSES.map((c) => <option key={c} value={c}>{c}</option>)}
        </Select>
        <Input type="number" min={1} max={20} value={character.level} onChange={(e) => onChange({ level: +e.target.value || 1 })} />
      </div>
      <Textarea rows={2} value={character.playstyle} onChange={(e) => onChange({ playstyle: e.target.value })} placeholder="How do they play? (reckless, cautious, greedy...)" />
      <Input value={character.quirk} onChange={(e) => onChange({ quirk: e.target.value })} placeholder="A quirk or habit..." />
      <label className="flex items-center gap-2 text-xs text-parchment-300/60 cursor-pointer">
        <input type="checkbox" checked={character.active} onChange={(e) => onChange({ active: e.target.checked })} className="accent-gold-500" />
        In the party right now
      </label>
    </div>
  );
}
