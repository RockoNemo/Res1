import { useRef, useState } from 'react';
import { Settings, Plus, Trash2, Download, Upload, Users, AlertTriangle, ScrollText, KeyRound, Eye, EyeOff, Bot } from 'lucide-react';
import { useActiveCampaign, useCampaignStore } from '@/store/useCampaignStore';
import { useAiSettingsStore, DEFAULT_MODEL } from '@/store/useAiSettingsStore';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Button, IconButton } from '@/components/ui/Button';
import { Input, Label, Textarea } from '@/components/ui/Field';
import { Modal } from '@/components/ui/Modal';
import type { PartyMember } from '@/types';

const blankMember: Omit<PartyMember, 'id'> = { name: '', playerName: '', race: '', class: '', level: 1, ac: 10, maxHp: 10, passivePerception: 10, notes: '' };

export function SettingsPage() {
  const campaign = useActiveCampaign();
  const campaigns = useCampaignStore((s) => s.campaigns);
  const activeCampaignId = useCampaignStore((s) => s.activeCampaignId);
  const createCampaign = useCampaignStore((s) => s.createCampaign);
  const deleteCampaign = useCampaignStore((s) => s.deleteCampaign);
  const setActiveCampaign = useCampaignStore((s) => s.setActiveCampaign);
  const updateCampaign = useCampaignStore((s) => s.updateCampaign);
  const addPartyMember = useCampaignStore((s) => s.addPartyMember);
  const updatePartyMember = useCampaignStore((s) => s.updatePartyMember);
  const removePartyMember = useCampaignStore((s) => s.removePartyMember);
  const importState = useCampaignStore((s) => s.importState);

  const [showMemberModal, setShowMemberModal] = useState(false);
  const [editingMemberId, setEditingMemberId] = useState<string | null>(null);
  const [memberDraft, setMemberDraft] = useState(blankMember);
  const [showNewCampaign, setShowNewCampaign] = useState(false);
  const [newCampaignName, setNewCampaignName] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const apiKey = useAiSettingsStore((s) => s.apiKey);
  const setApiKey = useAiSettingsStore((s) => s.setApiKey);
  const model = useAiSettingsStore((s) => s.model);
  const setModel = useAiSettingsStore((s) => s.setModel);
  const [showApiKey, setShowApiKey] = useState(false);

  if (!campaign) return null;

  function openNewMember() {
    setEditingMemberId(null);
    setMemberDraft(blankMember);
    setShowMemberModal(true);
  }
  function openEditMember(m: PartyMember) {
    setEditingMemberId(m.id);
    setMemberDraft(m);
    setShowMemberModal(true);
  }
  function saveMember() {
    if (!memberDraft.name.trim()) return;
    if (editingMemberId) updatePartyMember(editingMemberId, memberDraft);
    else addPartyMember(memberDraft);
    setShowMemberModal(false);
  }

  function exportBackup() {
    const state = { campaigns, activeCampaignId };
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ultimate-dm-companion-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function importBackup(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    file.text().then((text) => {
      try {
        const parsed = JSON.parse(text);
        if (!Array.isArray(parsed.campaigns)) throw new Error('bad shape');
        if (confirm('This will replace all current campaigns with the backup contents. Continue?')) {
          importState(parsed);
        }
      } catch {
        alert('Invalid backup file.');
      }
    });
    e.target.value = '';
  }

  return (
    <div>
      <PageHeader title="Settings" subtitle="Manage campaigns, your party roster, and data backups." icon={<Settings size={26} />} />

      <div className="grid lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader title="Campaigns" icon={<ScrollText size={18} />} right={<Button size="sm" icon={<Plus size={14} />} onClick={() => setShowNewCampaign(true)}>New</Button>} />
          <CardBody className="space-y-2">
            {campaigns.map((c) => (
              <div key={c.id} className="flex items-center justify-between rounded-md border border-ink-600 bg-ink-800/40 px-3 py-2">
                <button onClick={() => setActiveCampaign(c.id)} className={`text-sm truncate ${c.id === activeCampaignId ? 'text-gold-300 font-semibold' : 'text-parchment-200'}`}>
                  {c.name}
                </button>
                <IconButton
                  onClick={() => { if (campaigns.length > 1 && confirm(`Delete campaign "${c.name}"? This cannot be undone.`)) deleteCampaign(c.id); }}
                  className="text-parchment-300/40 hover:text-blood-400"
                  disabled={campaigns.length <= 1}
                >
                  <Trash2 size={14} />
                </IconButton>
              </div>
            ))}
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Active Campaign Details" />
          <CardBody className="space-y-3">
            <div>
              <Label>Name</Label>
              <Input value={campaign.name} onChange={(e) => updateCampaign(campaign.id, { name: e.target.value })} />
            </div>
            <div>
              <Label>Description</Label>
              <Textarea rows={3} value={campaign.description} onChange={(e) => updateCampaign(campaign.id, { description: e.target.value })} placeholder="A one-line pitch for this campaign..." />
            </div>
          </CardBody>
        </Card>
      </div>

      <Card className="mt-4">
        <CardHeader title="Party Roster" icon={<Users size={18} />} right={<Button size="sm" icon={<Plus size={14} />} onClick={openNewMember}>Add PC</Button>} />
        <CardBody>
          {campaign.party.length === 0 ? (
            <p className="text-sm text-parchment-300/40 text-center py-6">No party members added yet.</p>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {campaign.party.map((m) => (
                <button key={m.id} onClick={() => openEditMember(m)} className="text-left rounded-md border border-ink-600 bg-ink-800/40 px-3 py-2.5 hover:border-gold-500/60 transition-colors">
                  <div className="flex items-center justify-between">
                    <span className="font-heading text-parchment-100">{m.name}</span>
                    <IconButton onClick={(e) => { e.stopPropagation(); removePartyMember(m.id); }} className="p-1 text-parchment-300/40 hover:text-blood-400"><Trash2 size={12} /></IconButton>
                  </div>
                  <p className="text-xs text-parchment-300/50">{m.race} {m.class} · Lvl {m.level} · AC {m.ac} · {m.maxHp} HP</p>
                </button>
              ))}
            </div>
          )}
        </CardBody>
      </Card>

      <Card className="mt-4">
        <CardHeader title="AI Player Setup" icon={<Bot size={18} />} subtitle="Powers the Player Practice Table. Your key is stored only in this browser and sent directly to Anthropic — never through any server of ours." />
        <CardBody className="space-y-3">
          <div>
            <Label>Anthropic API Key</Label>
            <div className="relative">
              <Input
                type={showApiKey ? 'text' : 'password'}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="sk-ant-..."
                className="pr-9"
              />
              <IconButton onClick={() => setShowApiKey((v) => !v)} className="absolute right-1 top-1/2 -translate-y-1/2 p-1.5 text-parchment-300/50">
                {showApiKey ? <EyeOff size={14} /> : <Eye size={14} />}
              </IconButton>
            </div>
            <p className="mt-1 text-xs text-parchment-300/40 flex items-center gap-1"><KeyRound size={11} /> Get a key at console.anthropic.com/settings/keys</p>
          </div>
          <div>
            <Label>Model</Label>
            <Input value={model} onChange={(e) => setModel(e.target.value)} placeholder={DEFAULT_MODEL} />
            <p className="mt-1 text-xs text-parchment-300/40">Check console.anthropic.com/settings/models if a response says the model isn't found.</p>
          </div>
        </CardBody>
      </Card>

      <Card className="mt-4">
        <CardHeader title="Backup & Restore" icon={<Download size={18} />} subtitle="Everything is saved locally in your browser — export a backup to keep it safe or move it elsewhere." />
        <CardBody className="flex flex-wrap gap-2">
          <Button variant="secondary" icon={<Download size={15} />} onClick={exportBackup}>Export Full Backup</Button>
          <Button variant="secondary" icon={<Upload size={15} />} onClick={() => fileInputRef.current?.click()}>Import Backup</Button>
          <input ref={fileInputRef} type="file" accept="application/json" className="hidden" onChange={importBackup} />
        </CardBody>
      </Card>

      <Card className="mt-4 border-blood-500/40">
        <CardHeader title="Danger Zone" icon={<AlertTriangle size={18} className="text-blood-400" />} />
        <CardBody>
          <Button
            variant="danger"
            icon={<Trash2 size={15} />}
            onClick={() => {
              if (confirm('Erase ALL local data and start fresh? This cannot be undone.')) {
                localStorage.removeItem('ultimate-dm-companion-storage');
                window.location.reload();
              }
            }}
          >
            Erase All Local Data
          </Button>
        </CardBody>
      </Card>

      <Modal open={showMemberModal} onClose={() => setShowMemberModal(false)} title={editingMemberId ? 'Edit Party Member' : 'Add Party Member'}>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Character Name</Label><Input value={memberDraft.name} onChange={(e) => setMemberDraft({ ...memberDraft, name: e.target.value })} /></div>
            <div><Label>Player Name</Label><Input value={memberDraft.playerName} onChange={(e) => setMemberDraft({ ...memberDraft, playerName: e.target.value })} /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Race</Label><Input value={memberDraft.race} onChange={(e) => setMemberDraft({ ...memberDraft, race: e.target.value })} /></div>
            <div><Label>Class</Label><Input value={memberDraft.class} onChange={(e) => setMemberDraft({ ...memberDraft, class: e.target.value })} /></div>
          </div>
          <div className="grid grid-cols-4 gap-3">
            <div><Label>Level</Label><Input type="number" value={memberDraft.level} onChange={(e) => setMemberDraft({ ...memberDraft, level: +e.target.value || 1 })} /></div>
            <div><Label>AC</Label><Input type="number" value={memberDraft.ac} onChange={(e) => setMemberDraft({ ...memberDraft, ac: +e.target.value })} /></div>
            <div><Label>Max HP</Label><Input type="number" value={memberDraft.maxHp} onChange={(e) => setMemberDraft({ ...memberDraft, maxHp: +e.target.value })} /></div>
            <div><Label>Perception</Label><Input type="number" value={memberDraft.passivePerception} onChange={(e) => setMemberDraft({ ...memberDraft, passivePerception: +e.target.value })} /></div>
          </div>
          <div><Label>Notes</Label><Textarea rows={3} value={memberDraft.notes} onChange={(e) => setMemberDraft({ ...memberDraft, notes: e.target.value })} /></div>
          <Button variant="primary" className="w-full" onClick={saveMember}>Save</Button>
        </div>
      </Modal>

      <Modal open={showNewCampaign} onClose={() => setShowNewCampaign(false)} title="New Campaign">
        <div className="space-y-3">
          <div><Label>Campaign Name</Label><Input autoFocus value={newCampaignName} onChange={(e) => setNewCampaignName(e.target.value)} /></div>
          <Button
            variant="primary"
            className="w-full"
            onClick={() => {
              if (!newCampaignName.trim()) return;
              createCampaign(newCampaignName.trim());
              setNewCampaignName('');
              setShowNewCampaign(false);
            }}
          >
            Create Campaign
          </Button>
        </div>
      </Modal>
    </div>
  );
}
