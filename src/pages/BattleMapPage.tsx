import { useState } from 'react';
import { Map as MapIcon, Plus, MousePointer2, CloudFog, Ruler, Trash2, Image as ImageIcon, Eye, EyeOff, Users } from 'lucide-react';
import { useActiveCampaign, useCampaignStore } from '@/store/useCampaignStore';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Button, IconButton } from '@/components/ui/Button';
import { Input, Label } from '@/components/ui/Field';
import { Modal } from '@/components/ui/Modal';
import { MapCanvas } from '@/components/battlemap/MapCanvas';
import { clsx } from '@/lib/clsx';

const TOKEN_COLORS = ['#e2b957', '#8a6bd8', '#c53a52', '#4ade80', '#60a5fa', '#f97316', '#f472b6', '#ffffff'];

export function BattleMapPage() {
  const campaign = useActiveCampaign();
  const addMap = useCampaignStore((s) => s.addMap);
  const updateMap = useCampaignStore((s) => s.updateMap);
  const removeMap = useCampaignStore((s) => s.removeMap);
  const setActiveMap = useCampaignStore((s) => s.setActiveMap);
  const addToken = useCampaignStore((s) => s.addToken);
  const updateToken = useCampaignStore((s) => s.updateToken);
  const removeToken = useCampaignStore((s) => s.removeToken);

  const [showCreate, setShowCreate] = useState(false);
  const [mode, setMode] = useState<'select' | 'fog' | 'measure'>('select');
  const [selectedTokenId, setSelectedTokenId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: 'New Map', cols: 20, rows: 15, gridSize: 40, backgroundImage: '' as string | undefined });

  if (!campaign) return null;
  const activeMap = campaign.maps.find((m) => m.id === campaign.activeMapId) ?? campaign.maps[0];
  const selectedToken = activeMap?.tokens.find((t) => t.id === selectedTokenId);

  function createMap() {
    addMap({ name: form.name || 'New Map', cols: form.cols, rows: form.rows, gridSize: form.gridSize, backgroundImage: form.backgroundImage, tokens: [], fog: new Array(form.cols * form.rows).fill(false) });
    setShowCreate(false);
    setForm({ name: 'New Map', cols: 20, rows: 15, gridSize: 40, backgroundImage: '' });
  }

  function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setForm((f) => ({ ...f, backgroundImage: reader.result as string }));
    reader.readAsDataURL(file);
  }

  function addQuickToken(label: string, color: string, isHostile: boolean) {
    if (!activeMap) return;
    addToken(activeMap.id, { label, color, x: activeMap.gridSize * 2, y: activeMap.gridSize * 2, size: 1, isHostile });
  }

  return (
    <div>
      <PageHeader
        title="Battle Map"
        subtitle="Drag tokens onto a grid, paint fog of war, and measure distances live."
        icon={<MapIcon size={26} />}
        actions={<Button variant="primary" icon={<Plus size={15} />} onClick={() => setShowCreate(true)}>New Map</Button>}
      />

      {campaign.maps.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {campaign.maps.map((m) => (
            <button
              key={m.id}
              onClick={() => setActiveMap(m.id)}
              className={clsx(
                'rounded-md border px-3 py-1.5 text-sm transition-colors',
                activeMap?.id === m.id ? 'border-gold-500 bg-gold-500/15 text-gold-300' : 'border-ink-600 text-parchment-300/70 hover:border-gold-500/40',
              )}
            >
              {m.name}
            </button>
          ))}
        </div>
      )}

      {!activeMap ? (
        <Card><CardBody className="text-center py-16 text-parchment-300/40">No maps yet. Create one to get started.</CardBody></Card>
      ) : (
        <div className="grid lg:grid-cols-4 gap-4">
          <div className="lg:col-span-3 space-y-3">
            <Card>
              <CardBody className="flex flex-wrap items-center gap-2">
                <div className="flex rounded-md border border-ink-600 overflow-hidden">
                  {[
                    { m: 'select' as const, icon: MousePointer2, label: 'Move' },
                    { m: 'fog' as const, icon: CloudFog, label: 'Fog' },
                    { m: 'measure' as const, icon: Ruler, label: 'Measure' },
                  ].map(({ m, icon: Icon, label }) => (
                    <button
                      key={m}
                      onClick={() => setMode(m)}
                      className={clsx('flex items-center gap-1.5 px-3 py-1.5 text-sm', mode === m ? 'bg-gold-500/20 text-gold-300' : 'text-parchment-300/70 hover:bg-ink-700/50')}
                    >
                      <Icon size={14} /> {label}
                    </button>
                  ))}
                </div>
                <div className="flex gap-1.5">
                  <Button size="sm" variant="secondary" onClick={() => addQuickToken('PC', '#8a6bd8', false)}>+ PC Token</Button>
                  <Button size="sm" variant="secondary" onClick={() => addQuickToken('Foe', '#c53a52', true)}>+ Enemy Token</Button>
                </div>
                <div className="flex gap-1.5 ml-auto">
                  <Button size="sm" variant="secondary" icon={<Eye size={13} />} onClick={() => updateMap(activeMap.id, { fog: activeMap.fog.map(() => false) })}>Reveal All</Button>
                  <Button size="sm" variant="secondary" icon={<EyeOff size={13} />} onClick={() => updateMap(activeMap.id, { fog: activeMap.fog.map(() => true) })}>Fog All</Button>
                  <IconButton onClick={() => { if (confirm('Delete this map?')) removeMap(activeMap.id); }} className="text-parchment-300/40 hover:text-blood-400">
                    <Trash2 size={15} />
                  </IconButton>
                </div>
              </CardBody>
            </Card>

            <MapCanvas
              map={activeMap}
              mode={mode}
              selectedTokenId={selectedTokenId}
              onSelectToken={setSelectedTokenId}
              onMoveToken={(tokenId, x, y) => updateToken(activeMap.id, tokenId, { x, y })}
              onToggleFog={(idx) => {
                const fog = [...activeMap.fog];
                fog[idx] = !fog[idx];
                updateMap(activeMap.id, { fog });
              }}
            />
          </div>

          <Card className="h-fit">
            <CardHeader title="Token Inspector" icon={<Users size={18} />} />
            <CardBody>
              {!selectedToken ? (
                <p className="text-sm text-parchment-300/40">Select a token on the map to edit it.</p>
              ) : (
                <div className="space-y-3">
                  <div>
                    <Label>Label</Label>
                    <Input value={selectedToken.label} onChange={(e) => updateToken(activeMap.id, selectedToken.id, { label: e.target.value })} />
                  </div>
                  <div>
                    <Label>Color</Label>
                    <div className="flex flex-wrap gap-1.5">
                      {TOKEN_COLORS.map((c) => (
                        <button
                          key={c}
                          onClick={() => updateToken(activeMap.id, selectedToken.id, { color: c })}
                          className={clsx('h-6 w-6 rounded-full border-2', selectedToken.color === c ? 'border-gold-300' : 'border-transparent')}
                          style={{ backgroundColor: c }}
                        />
                      ))}
                    </div>
                  </div>
                  <div>
                    <Label>Size (grid squares)</Label>
                    <Input type="number" min={0.5} step={0.5} value={selectedToken.size} onChange={(e) => updateToken(activeMap.id, selectedToken.id, { size: +e.target.value || 1 })} />
                  </div>
                  <Button
                    variant="danger"
                    icon={<Trash2 size={14} />}
                    className="w-full"
                    onClick={() => { removeToken(activeMap.id, selectedToken.id); setSelectedTokenId(null); }}
                  >
                    Remove Token
                  </Button>
                </div>
              )}
            </CardBody>
          </Card>
        </div>
      )}

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Create New Map">
        <div className="space-y-3">
          <div><Label>Map Name</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
          <div className="grid grid-cols-3 gap-3">
            <div><Label>Columns</Label><Input type="number" value={form.cols} onChange={(e) => setForm({ ...form, cols: +e.target.value || 1 })} /></div>
            <div><Label>Rows</Label><Input type="number" value={form.rows} onChange={(e) => setForm({ ...form, rows: +e.target.value || 1 })} /></div>
            <div><Label>Grid px</Label><Input type="number" value={form.gridSize} onChange={(e) => setForm({ ...form, gridSize: +e.target.value || 20 })} /></div>
          </div>
          <div>
            <Label>Background Image (optional)</Label>
            <label className="flex items-center justify-center gap-2 rounded-md border border-dashed border-ink-500 py-4 cursor-pointer hover:border-gold-500/50 text-sm text-parchment-300/60">
              <ImageIcon size={16} /> {form.backgroundImage ? 'Image selected' : 'Click to upload'}
              <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
            </label>
          </div>
          <Button variant="primary" className="w-full" onClick={createMap}>Create Map</Button>
        </div>
      </Modal>
    </div>
  );
}
