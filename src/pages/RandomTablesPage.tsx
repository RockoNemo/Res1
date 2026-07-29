import { useState } from 'react';
import { Dices, RefreshCw } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardHeader, CardBody } from '@/components/ui/Card';
import { IconButton } from '@/components/ui/Button';
import {
  TAVERN_NAMES, SHOP_NAMES, QUEST_HOOKS, RUMORS, WEATHER, DUNGEON_DRESSING, TRAP_IDEAS,
  FIRST_NAMES, SURNAMES, LOCATION_NAME_PARTS,
} from '@/data/randomTables';
import { pick } from '@/lib/random';

function generateLocationName(): string {
  return `${pick(LOCATION_NAME_PARTS.prefixes)}${pick(LOCATION_NAME_PARTS.roots)}`;
}
function generateFullName(): string {
  const race = pick(Object.keys(FIRST_NAMES) as (keyof typeof FIRST_NAMES)[]);
  return `${pick(FIRST_NAMES[race])} ${pick(SURNAMES)}`;
}

interface TableConfig {
  title: string;
  roll: () => string;
}

const TABLES: TableConfig[] = [
  { title: 'Quest Hook', roll: () => pick(QUEST_HOOKS) },
  { title: 'Tavern Name', roll: () => pick(TAVERN_NAMES) },
  { title: 'Shop Name', roll: () => pick(SHOP_NAMES) },
  { title: 'Rumor', roll: () => pick(RUMORS) },
  { title: 'Weather', roll: () => pick(WEATHER) },
  { title: 'Dungeon Dressing', roll: () => pick(DUNGEON_DRESSING) },
  { title: 'Trap Idea', roll: () => pick(TRAP_IDEAS) },
  { title: 'Settlement Name', roll: generateLocationName },
  { title: 'Random Name', roll: generateFullName },
];

function TableCard({ config }: { config: TableConfig }) {
  const [result, setResult] = useState(config.roll());
  return (
    <Card>
      <CardHeader
        title={config.title}
        right={<IconButton onClick={() => setResult(config.roll())}><RefreshCw size={15} /></IconButton>}
      />
      <CardBody>
        <p className="text-parchment-100 text-sm leading-relaxed min-h-[3rem]">{result}</p>
      </CardBody>
    </Card>
  );
}

export function RandomTablesPage() {
  return (
    <div>
      <PageHeader
        title="Random Tables"
        subtitle="Instant inspiration for names, hooks, rumors, weather, dressing, and traps."
        icon={<Dices size={26} />}
      />
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {TABLES.map((t) => <TableCard key={t.title} config={t} />)}
      </div>
    </div>
  );
}
