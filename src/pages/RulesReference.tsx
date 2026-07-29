import { useState } from 'react';
import { BookMarked, Search } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Input } from '@/components/ui/Field';
import { Badge } from '@/components/ui/Badge';
import { CONDITIONS, RESTING_RULES, COVER_RULES, DC_GUIDELINES } from '@/data/conditions';

export function RulesReference() {
  const [search, setSearch] = useState('');
  const filtered = CONDITIONS.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div>
      <PageHeader title="Rules Reference" subtitle="Quick-lookup glossary for conditions, DCs, cover, and resting." icon={<BookMarked size={26} />} />

      <div className="grid lg:grid-cols-3 gap-4 mb-4">
        <Card>
          <CardHeader title="Difficulty Class Guidelines" />
          <CardBody className="space-y-1.5">
            {DC_GUIDELINES.map((d) => (
              <div key={d.difficulty} className="flex items-center justify-between text-sm bg-ink-800/50 rounded px-2.5 py-1.5">
                <span className="text-parchment-200">{d.difficulty}</span>
                <Badge tone="gold">DC {d.dc}</Badge>
              </div>
            ))}
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Cover" />
          <CardBody className="space-y-2">
            {COVER_RULES.map((c) => (
              <div key={c.name} className="text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-parchment-100 font-medium">{c.name}</span>
                  <Badge tone="arcane">{c.bonus}</Badge>
                </div>
                <p className="text-xs text-parchment-300/50">{c.example}</p>
              </div>
            ))}
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Resting" />
          <CardBody className="space-y-3 text-sm">
            <div>
              <div className="text-parchment-100 font-medium">Short Rest</div>
              <p className="text-parchment-300/60 text-xs mt-0.5">{RESTING_RULES.shortRest}</p>
            </div>
            <div>
              <div className="text-parchment-100 font-medium">Long Rest</div>
              <p className="text-parchment-300/60 text-xs mt-0.5">{RESTING_RULES.longRest}</p>
            </div>
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader
          title="Conditions"
          right={
            <div className="relative">
              <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-parchment-300/40" />
              <Input className="pl-7 w-48" placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
          }
        />
        <CardBody>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {filtered.map((c) => (
              <div key={c.name} className="rounded-md border border-ink-600 bg-ink-800/40 p-3">
                <h4 className="font-heading text-gold-300">{c.name}</h4>
                <p className="text-xs text-parchment-300/50 italic mb-1.5">{c.summary}</p>
                <ul className="text-xs text-parchment-200/80 list-disc list-inside space-y-0.5">
                  {c.effects.map((e, i) => <li key={i}>{e}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
