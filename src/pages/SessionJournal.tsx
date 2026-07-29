import { useState } from 'react';
import { ScrollText, Plus, Trash2, Edit3 } from 'lucide-react';
import { useActiveCampaign, useCampaignStore } from '@/store/useCampaignStore';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardBody } from '@/components/ui/Card';
import { Button, IconButton } from '@/components/ui/Button';
import { Input, Label, Textarea } from '@/components/ui/Field';
import { Modal } from '@/components/ui/Modal';
import { Badge } from '@/components/ui/Badge';
import type { SessionLogEntry } from '@/types';

type Draft = Omit<SessionLogEntry, 'id' | 'createdAt' | 'attendees'> & { attendeesText: string };

function blankDraft(nextNumber: number): Draft {
  return { sessionNumber: nextNumber, title: '', date: new Date().toISOString().slice(0, 10), recap: '', xpAwarded: 0, lootAwarded: '', attendeesText: '' };
}

export function SessionJournal() {
  const campaign = useActiveCampaign();
  const addSession = useCampaignStore((s) => s.addSession);
  const updateSession = useCampaignStore((s) => s.updateSession);
  const removeSession = useCampaignStore((s) => s.removeSession);

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft>(blankDraft(1));

  if (!campaign) return null;
  const sessions = [...campaign.sessions].sort((a, b) => b.sessionNumber - a.sessionNumber);

  function openNew() {
    setEditingId(null);
    setDraft(blankDraft((campaign?.sessions.length ?? 0) + 1));
    setShowModal(true);
  }
  function openEdit(s: SessionLogEntry) {
    setEditingId(s.id);
    setDraft({ ...s, attendeesText: s.attendees.join(', ') });
    setShowModal(true);
  }
  function save() {
    const attendees = draft.attendeesText.split(',').map((a) => a.trim()).filter(Boolean);
    const payload = { sessionNumber: draft.sessionNumber, title: draft.title, date: draft.date, recap: draft.recap, xpAwarded: draft.xpAwarded, lootAwarded: draft.lootAwarded, attendees };
    if (editingId) updateSession(editingId, payload);
    else addSession(payload);
    setShowModal(false);
  }

  return (
    <div>
      <PageHeader
        title="Session Journal"
        subtitle="Keep a running record of every session — recaps, XP, and loot awarded."
        icon={<ScrollText size={26} />}
        actions={<Button variant="primary" icon={<Plus size={15} />} onClick={openNew}>Log Session</Button>}
      />

      <div className="space-y-3">
        {sessions.length === 0 && (
          <Card><CardBody className="text-center py-16 text-parchment-300/40">No sessions logged yet.</CardBody></Card>
        )}
        {sessions.map((s) => (
          <Card key={s.id}>
            <CardBody>
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-heading text-lg text-gold-300">Session #{s.sessionNumber}{s.title ? `: ${s.title}` : ''}</h3>
                    <Badge tone="neutral">{s.date}</Badge>
                    {s.xpAwarded > 0 && <Badge tone="gold">{s.xpAwarded.toLocaleString()} XP</Badge>}
                  </div>
                  {s.attendees.length > 0 && <p className="text-xs text-parchment-300/50 mt-1">Attendees: {s.attendees.join(', ')}</p>}
                </div>
                <div className="flex gap-1">
                  <IconButton onClick={() => openEdit(s)}><Edit3 size={14} /></IconButton>
                  <IconButton onClick={() => removeSession(s.id)} className="text-parchment-300/40 hover:text-blood-400"><Trash2 size={14} /></IconButton>
                </div>
              </div>
              {s.recap && <p className="text-sm text-parchment-200/90 mt-3 whitespace-pre-wrap">{s.recap}</p>}
              {s.lootAwarded && <p className="text-xs text-parchment-300/60 mt-2"><span className="text-gold-400">Loot:</span> {s.lootAwarded}</p>}
            </CardBody>
          </Card>
        ))}
      </div>

      <Modal open={showModal} onClose={() => setShowModal(false)} title={editingId ? 'Edit Session' : 'Log New Session'} wide>
        <div className="grid sm:grid-cols-3 gap-3">
          <div><Label>Session #</Label><Input type="number" value={draft.sessionNumber} onChange={(e) => setDraft({ ...draft, sessionNumber: +e.target.value })} /></div>
          <div className="sm:col-span-2"><Label>Title</Label><Input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} placeholder="The Fall of Blackspire" /></div>
        </div>
        <div className="grid sm:grid-cols-3 gap-3 mt-3">
          <div><Label>Date</Label><Input type="date" value={draft.date} onChange={(e) => setDraft({ ...draft, date: e.target.value })} /></div>
          <div><Label>XP Awarded</Label><Input type="number" value={draft.xpAwarded} onChange={(e) => setDraft({ ...draft, xpAwarded: +e.target.value })} /></div>
          <div><Label>Attendees</Label><Input value={draft.attendeesText} onChange={(e) => setDraft({ ...draft, attendeesText: e.target.value })} placeholder="Comma separated" /></div>
        </div>
        <div className="mt-3">
          <Label>Recap</Label>
          <Textarea rows={6} value={draft.recap} onChange={(e) => setDraft({ ...draft, recap: e.target.value })} placeholder="What happened this session..." />
        </div>
        <div className="mt-3">
          <Label>Loot Awarded</Label>
          <Input value={draft.lootAwarded} onChange={(e) => setDraft({ ...draft, lootAwarded: e.target.value })} placeholder="500 gp, Ring of Protection..." />
        </div>
        <Button variant="primary" className="w-full mt-4" onClick={save}>Save Session</Button>
      </Modal>
    </div>
  );
}
