import { Link } from 'react-router-dom';
import { Users, ScrollText, Landmark, Swords, Dices, BookOpen, CalendarClock, Sparkles } from 'lucide-react';
import { useActiveCampaign, useCampaignStore } from '@/store/useCampaignStore';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { PageHeader } from '@/components/ui/PageHeader';
import { Badge } from '@/components/ui/Badge';
import { Input, Textarea } from '@/components/ui/Field';
import { NAV_ITEMS } from '@/components/layout/navConfig';

function StatTile({ label, value, icon: Icon, to }: { label: string; value: number | string; icon: typeof Users; to: string }) {
  return (
    <Link to={to} className="group">
      <Card className="p-4 hover:border-gold-500/60 transition-colors h-full">
        <div className="flex items-center justify-between">
          <Icon size={20} className="text-gold-400" />
          <span className="text-2xl font-heading text-parchment-100">{value}</span>
        </div>
        <div className="mt-2 text-sm text-parchment-300/60 group-hover:text-parchment-200">{label}</div>
      </Card>
    </Link>
  );
}

export function Dashboard() {
  const campaign = useActiveCampaign();
  const updateCampaign = useCampaignStore((s) => s.updateCampaign);

  if (!campaign) return null;

  const recentRolls = campaign.diceHistory.slice(0, 5);
  const recentSessions = campaign.sessions.slice(0, 3);
  const shortcuts = NAV_ITEMS.filter((n) => n.to !== '/' && n.to !== '/settings');

  return (
    <div>
      <PageHeader
        title={campaign.name}
        subtitle={campaign.description || 'Add a description in Settings to set the scene for this campaign.'}
        icon={<Sparkles size={26} />}
      />

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-6">
        <StatTile label="Party Members" value={campaign.party.length} icon={Users} to="/settings" />
        <StatTile label="NPCs Tracked" value={campaign.npcs.length} icon={Users} to="/npcs" />
        <StatTile label="Wiki Pages" value={campaign.wikiPages.length} icon={Landmark} to="/wiki" />
        <StatTile label="Sessions Logged" value={campaign.sessions.length} icon={ScrollText} to="/journal" />
        <StatTile label="Combatants Active" value={campaign.combat.combatants.length} icon={Swords} to="/initiative" />
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <CardHeader title="Campaign Notes" icon={<ScrollText size={18} />} subtitle="Private DM notes — visible only to you" />
          <CardBody>
            <Textarea
              rows={6}
              value={campaign.campaignNotes ?? ''}
              onChange={(e) => updateCampaign(campaign.id, { campaignNotes: e.target.value })}
              placeholder="Big-picture plot threads, secrets, foreshadowing..."
            />
            <div className="mt-4 flex items-center gap-2">
              <CalendarClock size={16} className="text-gold-400" />
              <label className="text-sm text-parchment-300/70">Next session:</label>
              <Input
                type="date"
                value={campaign.nextSessionDate ?? ''}
                onChange={(e) => updateCampaign(campaign.id, { nextSessionDate: e.target.value })}
                className="w-auto"
              />
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Recent Dice Rolls" icon={<Dices size={18} />} />
          <CardBody className="space-y-2">
            {recentRolls.length === 0 && <p className="text-sm text-parchment-300/40">No rolls yet — try the dice widget!</p>}
            {recentRolls.map((r) => (
              <div key={r.id} className="flex items-center justify-between text-sm bg-ink-800/50 rounded px-2.5 py-1.5">
                <span className="text-parchment-200 truncate">{r.label ?? r.expression}</span>
                <span className="font-heading text-gold-300">{r.result}</span>
              </div>
            ))}
          </CardBody>
        </Card>
      </div>

      <div className="grid lg:grid-cols-3 gap-4 mt-4">
        <Card>
          <CardHeader title="Recent Sessions" icon={<BookOpen size={18} />} />
          <CardBody className="space-y-2">
            {recentSessions.length === 0 && <p className="text-sm text-parchment-300/40">No sessions logged yet.</p>}
            {recentSessions.map((s) => (
              <div key={s.id} className="rounded bg-ink-800/50 px-2.5 py-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-parchment-200 font-medium">#{s.sessionNumber} — {s.title || 'Untitled'}</span>
                  <Badge tone="gold">{s.date || 'no date'}</Badge>
                </div>
              </div>
            ))}
            <Link to="/journal" className="block text-center text-xs text-gold-400 hover:underline pt-1">Go to Session Journal →</Link>
          </CardBody>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader title="Quick Access" icon={<Sparkles size={18} />} />
          <CardBody>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {shortcuts.map(({ to, label, icon: Icon }) => (
                <Link
                  key={to}
                  to={to}
                  className="flex items-center gap-2 rounded-md border border-ink-600 bg-ink-800/40 px-3 py-2.5 text-sm text-parchment-200 hover:border-gold-500/60 hover:bg-ink-700/50 transition-colors"
                >
                  <Icon size={16} className="text-gold-400 shrink-0" />
                  <span className="truncate">{label}</span>
                </Link>
              ))}
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
