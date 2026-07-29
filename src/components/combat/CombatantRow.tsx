import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useState } from 'react';
import { GripVertical, Heart, Shield, Skull, Trash2, Plus, Minus, Sparkles } from 'lucide-react';
import type { Combatant, ConditionTag } from '@/types';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Badge } from '@/components/ui/Badge';
import { IconButton } from '@/components/ui/Button';
import { clsx } from '@/lib/clsx';

const ALL_CONDITIONS: ConditionTag[] = [
  'Blinded', 'Charmed', 'Deafened', 'Frightened', 'Grappled', 'Incapacitated', 'Invisible',
  'Paralyzed', 'Petrified', 'Poisoned', 'Prone', 'Restrained', 'Stunned', 'Unconscious', 'Concentrating',
];

interface Props {
  combatant: Combatant;
  isActive: boolean;
  onUpdate: (patch: Partial<Combatant>) => void;
  onRemove: () => void;
  onToggleCondition: (c: ConditionTag) => void;
}

export function CombatantRow({ combatant, isActive, onUpdate, onRemove, onToggleCondition }: Props) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: combatant.id });
  const [dmg, setDmg] = useState('');
  const [showConditions, setShowConditions] = useState(false);

  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1 };

  function applyDamage(sign: 1 | -1) {
    const amount = parseInt(dmg, 10);
    if (Number.isNaN(amount) || amount <= 0) return;
    if (sign === -1) {
      let remaining = amount;
      let tempHp = combatant.tempHp;
      if (tempHp > 0) {
        const absorbed = Math.min(tempHp, remaining);
        tempHp -= absorbed;
        remaining -= absorbed;
      }
      const newHp = Math.max(0, combatant.hp - remaining);
      onUpdate({ hp: newHp, tempHp, isDead: newHp === 0 && combatant.maxHp > 0 ? combatant.isDead : combatant.isDead });
    } else {
      onUpdate({ hp: Math.min(combatant.maxHp, combatant.hp + amount), isDead: false });
    }
    setDmg('');
  }

  const isDown = combatant.hp <= 0;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={clsx(
        'rounded-lg border p-3 transition-colors',
        isActive ? 'border-gold-500 bg-gold-500/[0.07] shadow-md shadow-gold-900/20' : 'border-ink-600 bg-ink-850/60',
        isDown && 'opacity-60',
      )}
    >
      <div className="flex items-start gap-2">
        <button {...attributes} {...listeners} className="mt-1 cursor-grab text-parchment-300/30 hover:text-gold-400 active:cursor-grabbing">
          <GripVertical size={16} />
        </button>

        <div className="flex flex-col items-center w-12 shrink-0">
          <span className="text-[10px] uppercase text-parchment-300/40">Init</span>
          <input
            type="number"
            value={combatant.initiative}
            onChange={(e) => onUpdate({ initiative: parseInt(e.target.value, 10) || 0 })}
            className="w-12 rounded border border-ink-500 bg-ink-800 text-center text-sm font-heading text-gold-300 py-0.5"
          />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <input
              value={combatant.name}
              onChange={(e) => onUpdate({ name: e.target.value })}
              className="bg-transparent font-heading text-parchment-100 text-base min-w-0 flex-1 focus:outline-none focus:text-gold-300"
            />
            <Badge tone={combatant.isPlayer ? 'arcane' : 'blood'}>{combatant.isPlayer ? 'PC' : 'Monster'}</Badge>
            {isActive && <Badge tone="gold">Current Turn</Badge>}
            {isDown && <Badge tone="blood"><Skull size={11} className="inline mr-0.5" />Down</Badge>}
          </div>

          <div className="mt-2 flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-1 text-xs text-parchment-300/60">
              <Shield size={13} className="text-gold-400" />
              AC
              <input
                type="number"
                value={combatant.ac}
                onChange={(e) => onUpdate({ ac: parseInt(e.target.value, 10) || 0 })}
                className="w-10 rounded border border-ink-500 bg-ink-800 text-center text-parchment-100 py-0.5"
              />
            </div>
            <div className="flex items-center gap-1 text-xs text-parchment-300/60">
              <Heart size={13} className="text-blood-400" />
              HP
              <input
                type="number"
                value={combatant.hp}
                onChange={(e) => onUpdate({ hp: parseInt(e.target.value, 10) || 0 })}
                className="w-12 rounded border border-ink-500 bg-ink-800 text-center text-parchment-100 py-0.5"
              />
              / {combatant.maxHp}
              {combatant.tempHp > 0 && <span className="text-arcane-400">(+{combatant.tempHp})</span>}
            </div>
            <div className="flex items-center gap-1">
              <input
                value={dmg}
                onChange={(e) => setDmg(e.target.value)}
                placeholder="amt"
                className="w-14 rounded border border-ink-500 bg-ink-800 text-center text-xs py-0.5 placeholder:text-parchment-300/30"
              />
              <IconButton onClick={() => applyDamage(1)} title="Damage" className="text-blood-400 hover:bg-blood-500/20 p-1">
                <Minus size={13} />
              </IconButton>
              <IconButton onClick={() => applyDamage(-1)} title="Heal" className="text-emerald-400 hover:bg-emerald-500/20 p-1">
                <Plus size={13} />
              </IconButton>
            </div>
            {combatant.legendaryActionsMax ? (
              <div className="flex items-center gap-1 text-xs text-arcane-400">
                <Sparkles size={13} />
                LA {combatant.legendaryActionsLeft ?? 0}/{combatant.legendaryActionsMax}
                <button
                  onClick={() => onUpdate({ legendaryActionsLeft: combatant.legendaryActionsMax })}
                  className="underline text-[10px] text-parchment-300/40 hover:text-gold-300"
                >
                  reset
                </button>
              </div>
            ) : null}
          </div>

          <div className="mt-2">
            <ProgressBar value={combatant.hp} max={combatant.maxHp} />
          </div>

          {isDown && combatant.isPlayer && (
            <div className="mt-2 flex items-center gap-4 text-xs">
              <div className="flex items-center gap-1">
                <span className="text-emerald-400">Success</span>
                {[0, 1, 2].map((i) => (
                  <button
                    key={i}
                    onClick={() => onUpdate({ deathSaves: { ...combatant.deathSaves, successes: combatant.deathSaves.successes === i + 1 ? i : i + 1 } })}
                    className={clsx('h-3.5 w-3.5 rounded-full border', i < combatant.deathSaves.successes ? 'bg-emerald-500 border-emerald-400' : 'border-parchment-300/30')}
                  />
                ))}
              </div>
              <div className="flex items-center gap-1">
                <span className="text-blood-400">Fail</span>
                {[0, 1, 2].map((i) => (
                  <button
                    key={i}
                    onClick={() => onUpdate({ deathSaves: { ...combatant.deathSaves, failures: combatant.deathSaves.failures === i + 1 ? i : i + 1 } })}
                    className={clsx('h-3.5 w-3.5 rounded-full border', i < combatant.deathSaves.failures ? 'bg-blood-500 border-blood-400' : 'border-parchment-300/30')}
                  />
                ))}
              </div>
            </div>
          )}

          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            {combatant.conditions.map((c) => (
              <button key={c} onClick={() => onToggleCondition(c)}>
                <Badge tone="arcane" className="cursor-pointer hover:bg-arcane-500/25">{c} ×</Badge>
              </button>
            ))}
            <button
              onClick={() => setShowConditions((s) => !s)}
              className="text-[11px] text-parchment-300/40 hover:text-gold-300 underline"
            >
              {showConditions ? 'close' : '+ condition'}
            </button>
          </div>
          {showConditions && (
            <div className="mt-1.5 flex flex-wrap gap-1">
              {ALL_CONDITIONS.filter((c) => !combatant.conditions.includes(c)).map((c) => (
                <button
                  key={c}
                  onClick={() => { onToggleCondition(c); }}
                  className="rounded border border-ink-500 px-1.5 py-0.5 text-[11px] text-parchment-300/60 hover:border-gold-500 hover:text-gold-300"
                >
                  {c}
                </button>
              ))}
            </div>
          )}
        </div>

        <IconButton onClick={onRemove} className="text-parchment-300/40 hover:text-blood-400">
          <Trash2 size={15} />
        </IconButton>
      </div>
    </div>
  );
}
