import { useMemo, useState } from 'react';
import { Landmark, Plus, Trash2, Edit3, Search } from 'lucide-react';
import { useActiveCampaign, useCampaignStore } from '@/store/useCampaignStore';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardBody } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input, Label, Select, Textarea } from '@/components/ui/Field';
import { Modal } from '@/components/ui/Modal';
import { Badge } from '@/components/ui/Badge';
import type { WikiPage } from '@/types';

const CATEGORIES: WikiPage['category'][] = ['Location', 'Faction', 'Item', 'Event', 'Other'];

type Draft = { title: string; category: WikiPage['category']; content: string; tagsText: string };
const blankDraft: Draft = { title: '', category: 'Location', content: '', tagsText: '' };

function renderContent(content: string, pagesByTitle: Map<string, WikiPage>, onNavigate: (id: string) => void) {
  const parts = content.split(/(\[\[[^\]]+\]\])/g);
  return parts.map((part, i) => {
    const match = part.match(/^\[\[([^\]]+)\]\]$/);
    if (!match) return <span key={i}>{part}</span>;
    const title = match[1];
    const target = pagesByTitle.get(title.toLowerCase());
    if (!target) return <span key={i} className="text-parchment-300/40 italic">[[{title}]]</span>;
    return (
      <button key={i} onClick={() => onNavigate(target.id)} className="text-gold-400 underline decoration-dotted hover:text-gold-300">
        {title}
      </button>
    );
  });
}

export function WorldWiki() {
  const campaign = useActiveCampaign();
  const addWikiPage = useCampaignStore((s) => s.addWikiPage);
  const updateWikiPage = useCampaignStore((s) => s.updateWikiPage);
  const removeWikiPage = useCampaignStore((s) => s.removeWikiPage);

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | WikiPage['category']>('All');
  const [openPageId, setOpenPageId] = useState<string | null>(null);
  const [showEdit, setShowEdit] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft>(blankDraft);

  const pages = campaign?.wikiPages ?? [];
  const pagesByTitle = useMemo(() => new Map(pages.map((p) => [p.title.toLowerCase(), p])), [pages]);
  const filtered = pages
    .filter((p) => p.title.toLowerCase().includes(search.toLowerCase()))
    .filter((p) => categoryFilter === 'All' || p.category === categoryFilter);
  const openPage = pages.find((p) => p.id === openPageId);
  const backlinks = openPage ? pages.filter((p) => p.id !== openPage.id && p.content.toLowerCase().includes(`[[${openPage.title.toLowerCase()}]]`)) : [];

  function openNew() {
    setEditingId(null);
    setDraft(blankDraft);
    setShowEdit(true);
  }
  function openEdit(p: WikiPage) {
    setEditingId(p.id);
    setDraft({ title: p.title, category: p.category, content: p.content, tagsText: p.tags.join(', ') });
    setShowEdit(true);
  }
  function save() {
    if (!draft.title.trim()) return;
    const tags = draft.tagsText.split(',').map((t) => t.trim()).filter(Boolean);
    if (editingId) updateWikiPage(editingId, { title: draft.title, category: draft.category, content: draft.content, tags });
    else addWikiPage({ title: draft.title, category: draft.category, content: draft.content, tags });
    setShowEdit(false);
  }

  return (
    <div>
      <PageHeader
        title="World Wiki"
        subtitle="Build an interconnected knowledge base of locations, factions, and lore. Link pages with [[Page Title]]."
        icon={<Landmark size={26} />}
        actions={<Button variant="primary" icon={<Plus size={15} />} onClick={openNew}>New Page</Button>}
      />

      <div className="flex flex-wrap gap-3 mb-4">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-parchment-300/40" />
          <Input className="pl-8" placeholder="Search wiki..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Select className="w-auto" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value as typeof categoryFilter)}>
          <option value="All">All Categories</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </Select>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {filtered.map((p) => (
          <Card key={p.id} className="cursor-pointer hover:border-gold-500/60 transition-colors" >
            <CardBody onClick={() => setOpenPageId(p.id)}>
              <div className="flex items-center justify-between">
                <h3 className="font-heading text-parchment-100 truncate">{p.title}</h3>
                <Badge tone="arcane">{p.category}</Badge>
              </div>
              <p className="text-sm text-parchment-300/60 mt-1.5 line-clamp-2">{p.content.replace(/\[\[|\]\]/g, '') || 'No content yet.'}</p>
            </CardBody>
          </Card>
        ))}
        {filtered.length === 0 && <p className="text-parchment-300/40 col-span-full text-center py-10">No wiki pages yet.</p>}
      </div>

      <Modal open={!!openPage} onClose={() => setOpenPageId(null)} title={openPage?.title ?? ''} wide>
        {openPage && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <Badge tone="arcane">{openPage.category}</Badge>
              <div className="flex gap-1.5">
                <Button size="sm" variant="secondary" icon={<Edit3 size={13} />} onClick={() => openEdit(openPage)}>Edit</Button>
                <Button size="sm" variant="danger" icon={<Trash2 size={13} />} onClick={() => { removeWikiPage(openPage.id); setOpenPageId(null); }}>Delete</Button>
              </div>
            </div>
            <p className="whitespace-pre-wrap text-parchment-100 leading-relaxed">{renderContent(openPage.content, pagesByTitle, setOpenPageId)}</p>
            {openPage.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-4">
                {openPage.tags.map((t) => <Badge key={t} tone="gold">{t}</Badge>)}
              </div>
            )}
            {backlinks.length > 0 && (
              <div className="mt-5 pt-3 border-t border-ink-600">
                <div className="text-xs uppercase text-parchment-300/50 mb-2">Linked from</div>
                <div className="flex flex-wrap gap-1.5">
                  {backlinks.map((b) => (
                    <button key={b.id} onClick={() => setOpenPageId(b.id)}>
                      <Badge tone="neutral" className="cursor-pointer hover:bg-ink-600">{b.title}</Badge>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>

      <Modal open={showEdit} onClose={() => setShowEdit(false)} title={editingId ? 'Edit Page' : 'New Wiki Page'} wide>
        <div className="grid sm:grid-cols-2 gap-3">
          <div><Label>Title</Label><Input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} /></div>
          <div>
            <Label>Category</Label>
            <Select value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value as WikiPage['category'] })}>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </Select>
          </div>
        </div>
        <div className="mt-3">
          <Label>Content (use [[Page Title]] to link other pages)</Label>
          <Textarea rows={8} value={draft.content} onChange={(e) => setDraft({ ...draft, content: e.target.value })} />
        </div>
        <div className="mt-3">
          <Label>Tags</Label>
          <Input value={draft.tagsText} onChange={(e) => setDraft({ ...draft, tagsText: e.target.value })} placeholder="Comma separated" />
        </div>
        <Button variant="primary" className="w-full mt-4" onClick={save}>Save Page</Button>
      </Modal>
    </div>
  );
}
