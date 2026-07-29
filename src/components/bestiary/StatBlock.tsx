import type { Monster } from '@/types';
import { abilityModifier, formatModifier } from '@/lib/dice';
import { Badge } from '@/components/ui/Badge';

const ABILITY_LABELS: { key: keyof Monster['abilities']; label: string }[] = [
  { key: 'str', label: 'STR' }, { key: 'dex', label: 'DEX' }, { key: 'con', label: 'CON' },
  { key: 'int', label: 'INT' }, { key: 'wis', label: 'WIS' }, { key: 'cha', label: 'CHA' },
];

export function StatBlock({ monster }: { monster: Monster }) {
  return (
    <div className="font-body">
      <div className="flex items-center gap-2 flex-wrap">
        <h3 className="font-heading text-xl text-gold-300">{monster.name}</h3>
        {monster.custom && <Badge tone="arcane">Custom</Badge>}
      </div>
      <p className="italic text-parchment-300/60 text-sm">{monster.size} {monster.type}, {monster.alignment}</p>
      <div className="gold-divider my-2" />
      <div className="text-sm space-y-1">
        <p><span className="text-gold-400 font-semibold">Armor Class</span> {monster.ac} {monster.acNote}</p>
        <p><span className="text-gold-400 font-semibold">Hit Points</span> {monster.hp} ({monster.hitDice})</p>
        <p><span className="text-gold-400 font-semibold">Speed</span> {monster.speed}</p>
      </div>
      <div className="gold-divider my-2" />
      <div className="grid grid-cols-6 gap-1 text-center text-xs">
        {ABILITY_LABELS.map(({ key, label }) => (
          <div key={key} className="rounded bg-ink-800/60 py-1.5">
            <div className="text-parchment-300/50">{label}</div>
            <div className="text-parchment-100 font-medium">{monster.abilities[key]} ({formatModifier(abilityModifier(monster.abilities[key]))})</div>
          </div>
        ))}
      </div>
      <div className="gold-divider my-2" />
      <div className="text-sm space-y-1">
        {monster.savingThrows && <p><span className="text-gold-400 font-semibold">Saving Throws</span> {monster.savingThrows}</p>}
        {monster.skills && <p><span className="text-gold-400 font-semibold">Skills</span> {monster.skills}</p>}
        {monster.damageResistances && <p><span className="text-gold-400 font-semibold">Damage Resistances</span> {monster.damageResistances}</p>}
        {monster.damageImmunities && <p><span className="text-gold-400 font-semibold">Damage Immunities</span> {monster.damageImmunities}</p>}
        {monster.conditionImmunities && <p><span className="text-gold-400 font-semibold">Condition Immunities</span> {monster.conditionImmunities}</p>}
        <p><span className="text-gold-400 font-semibold">Senses</span> {monster.senses}</p>
        <p><span className="text-gold-400 font-semibold">Languages</span> {monster.languages}</p>
        <p><span className="text-gold-400 font-semibold">Challenge</span> {monster.cr} ({monster.xp.toLocaleString()} XP)</p>
      </div>
      {monster.traits && monster.traits.length > 0 && (
        <>
          <div className="gold-divider my-2" />
          <div className="space-y-1.5 text-sm">
            {monster.traits.map((t) => (
              <p key={t.name}><span className="italic font-semibold text-parchment-100">{t.name}.</span> {t.desc}</p>
            ))}
          </div>
        </>
      )}
      {monster.actions && monster.actions.length > 0 && (
        <>
          <h4 className="font-heading text-gold-300 mt-3 mb-1 border-b border-gold-600/40">Actions</h4>
          <div className="space-y-1.5 text-sm">
            {monster.actions.map((a) => (
              <p key={a.name}><span className="italic font-semibold text-parchment-100">{a.name}.</span> {a.desc}</p>
            ))}
          </div>
        </>
      )}
      {monster.legendaryActions && monster.legendaryActions.length > 0 && (
        <>
          <h4 className="font-heading text-gold-300 mt-3 mb-1 border-b border-gold-600/40">Legendary Actions</h4>
          <div className="space-y-1.5 text-sm">
            {monster.legendaryActions.map((a) => (
              <p key={a.name}><span className="italic font-semibold text-parchment-100">{a.name}.</span> {a.desc}</p>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
