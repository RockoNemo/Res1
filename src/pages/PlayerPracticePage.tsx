import { useEffect, useRef, useState } from 'react';
import {
  Drama, Shuffle, Plus, Send, Target, Sparkles, Eye, EyeOff, Loader2, Bot, Dices, Trash2, TriangleAlert,
} from 'lucide-react';
import { useActiveCampaign, useCampaignStore } from '@/store/useCampaignStore';
import { useAiSettingsStore } from '@/store/useAiSettingsStore';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Button, IconButton } from '@/components/ui/Button';
import { Input, Label, Select, Textarea } from '@/components/ui/Field';
import { Modal } from '@/components/ui/Modal';
import { PartyRosterCard } from '@/components/practice/PartyRosterCard';
import { FormattedText } from '@/components/practice/FormattedText';
import { makeId } from '@/lib/id';
import { pick, randInt } from '@/lib/random';
import { rollD20 } from '@/lib/dice';
import { sendChatMessage, AnthropicApiError } from '@/lib/anthropicClient';
import { buildPartySystemPrompt, buildSuggestionSystemPrompt, toApiTurns } from '@/lib/practicePrompts';
import {
  PC_CLASSES, RACE_POOL, PLAYER_PLAYSTYLES, PLAYER_QUIRKS, PARTY_COLORS, PC_FIRST_NAMES, PC_SURNAMES,
} from '@/data/partyArchetypes';
import type { AiPartyCharacter, Campaign, PracticeMessage } from '@/types';

function makeCharacter(colorIndex: number): AiPartyCharacter {
  return {
    id: makeId(),
    name: `${pick(PC_FIRST_NAMES)} ${pick(PC_SURNAMES)}`,
    race: pick(RACE_POOL),
    class: pick(PC_CLASSES),
    level: randInt(2, 8),
    playstyle: pick(PLAYER_PLAYSTYLES),
    quirk: pick(PLAYER_QUIRKS),
    color: PARTY_COLORS[colorIndex % PARTY_COLORS.length],
    active: true,
  };
}

function rerollFlavor(): Partial<AiPartyCharacter> {
  return { race: pick(RACE_POOL), class: pick(PC_CLASSES), level: randInt(2, 8), playstyle: pick(PLAYER_PLAYSTYLES), quirk: pick(PLAYER_QUIRKS) };
}

function localTurn(speaker: PracticeMessage['speaker'], text: string): PracticeMessage {
  return { id: makeId(), speaker, text, timestamp: Date.now() };
}

export function PlayerPracticePage() {
  const campaign = useActiveCampaign();
  const setAiParty = useCampaignStore((s) => s.setAiParty);
  const updateAiPartyMember = useCampaignStore((s) => s.updateAiPartyMember);
  const setPracticeSceneNotes = useCampaignStore((s) => s.setPracticeSceneNotes);
  const addPracticeMessage = useCampaignStore((s) => s.addPracticeMessage);
  const updatePracticeMessage = useCampaignStore((s) => s.updatePracticeMessage);
  const clearPracticeMessages = useCampaignStore((s) => s.clearPracticeMessages);
  const apiKey = useAiSettingsStore((s) => s.apiKey);
  const model = useAiSettingsStore((s) => s.model);

  const [input, setInput] = useState('');
  const [target, setTarget] = useState('__party__');
  const [busy, setBusy] = useState(false);
  const [rollOpen, setRollOpen] = useState(false);
  const [rollSkill, setRollSkill] = useState('Perception');
  const [rollDc, setRollDc] = useState(12);
  const scrollRef = useRef<HTMLDivElement>(null);

  const messages = campaign?.practiceMessages ?? [];

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages.length]);

  if (!campaign) return null;
  const activeCampaign: Campaign = campaign;

  const activeParty = activeCampaign.aiParty.filter((c) => c.active);
  const targetChar = activeParty.find((c) => c.id === target);

  function runPartyTurn(userText: string, systemNote: string | null, targetName: string | null) {
    if (!apiKey.trim()) {
      addPracticeMessage({ speaker: 'system', text: 'No Anthropic API key set. Add one in Settings → AI Player Setup before the party can respond.' });
      return;
    }
    const newMessages = [...activeCampaign.practiceMessages];
    if (systemNote) {
      addPracticeMessage({ speaker: 'system', text: systemNote });
      newMessages.push(localTurn('system', systemNote));
    }
    const trimmed = userText.trim();
    if (trimmed) {
      addPracticeMessage({ speaker: 'dm', text: trimmed });
      newMessages.push(localTurn('dm', trimmed));
    }
    const pendingId = addPracticeMessage({ speaker: 'party', text: '', pending: true, characterName: targetName ?? undefined });
    setBusy(true);
    const system = buildPartySystemPrompt({ ...activeCampaign, practiceMessages: newMessages }, targetName);
    const turns = toApiTurns(newMessages);
    sendChatMessage({ apiKey, model, system, messages: turns })
      .then((text) => updatePracticeMessage(pendingId, { text, pending: false }))
      .catch((err) => updatePracticeMessage(pendingId, { text: err instanceof AnthropicApiError ? err.message : 'Something went wrong reaching the AI.', pending: false, error: true }))
      .finally(() => setBusy(false));
  }

  function handleSend() {
    if (!input.trim() || busy) return;
    runPartyTurn(input, null, targetChar?.name ?? null);
    setInput('');
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  function handleRollSubmit() {
    const roll = rollD20();
    const pass = roll.total >= rollDc;
    const who = targetChar?.name ?? 'the party';
    const note = `DM calls for a DC ${rollDc} ${rollSkill || 'ability'} check from ${who}. d20 result: ${roll.total} — ${pass ? 'Success' : 'Failure'}.`;
    runPartyTurn('', note, targetChar?.name ?? null);
    setRollOpen(false);
  }

  function requestSuggestion() {
    if (busy) return;
    if (!apiKey.trim()) {
      addPracticeMessage({ speaker: 'system', text: 'No Anthropic API key set. Add one in Settings → AI Player Setup to get suggestions.' });
      return;
    }
    const pendingId = addPracticeMessage({ speaker: 'suggestion', text: '', pending: true, revealed: false });
    setBusy(true);
    const system = buildSuggestionSystemPrompt(activeCampaign);
    const turns = toApiTurns(activeCampaign.practiceMessages);
    const safeTurns = turns.length ? turns : [{ role: 'user' as const, content: '(The DM is about to start the scene; no dialogue yet.)' }];
    sendChatMessage({ apiKey, model, system, messages: safeTurns, maxTokens: 350 })
      .then((text) => updatePracticeMessage(pendingId, { text, pending: false }))
      .catch((err) => updatePracticeMessage(pendingId, { text: err instanceof AnthropicApiError ? err.message : 'Something went wrong reaching the AI.', pending: false, error: true }))
      .finally(() => setBusy(false));
  }

  return (
    <div>
      <PageHeader
        title="Player Practice Table"
        subtitle="Narrate as the DM. The AI improvises your party's reactions, in character, so you can rehearse running the table."
        icon={<Drama size={26} />}
        actions={messages.length > 0 ? (
          <Button size="sm" variant="ghost" icon={<Trash2 size={14} />} onClick={() => { if (confirm('Clear the whole practice transcript?')) clearPracticeMessages(); }}>
            Clear Transcript
          </Button>
        ) : undefined}
      />

      <div className="grid lg:grid-cols-[340px_1fr] gap-4 items-start">
        <div className="space-y-4">
          <Card>
            <CardHeader
              title="Your AI Players"
              subtitle={`${activeParty.length}/4 in the party`}
              icon={<Bot size={17} />}
              right={<Button size="sm" icon={<Shuffle size={14} />} onClick={() => setAiParty([0, 1, 2, 3].map(makeCharacter))}>Generate Party</Button>}
            />
            <CardBody className="space-y-2.5 max-h-[600px] overflow-y-auto">
              {campaign.aiParty.length === 0 && (
                <p className="text-sm text-parchment-300/40 text-center py-6">No AI players yet — click "Generate Party" for an instant table of four.</p>
              )}
              {campaign.aiParty.map((c) => (
                <PartyRosterCard
                  key={c.id}
                  character={c}
                  onChange={(patch) => updateAiPartyMember(c.id, patch)}
                  onReroll={() => updateAiPartyMember(c.id, rerollFlavor())}
                  onRemove={() => setAiParty(campaign.aiParty.filter((m) => m.id !== c.id))}
                />
              ))}
              {campaign.aiParty.length < 4 && (
                <Button variant="secondary" size="sm" className="w-full" icon={<Plus size={14} />} onClick={() => setAiParty([...campaign.aiParty, makeCharacter(campaign.aiParty.length)])}>
                  Add Player
                </Button>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Scene / Context" subtitle="Fed to the AI so reactions stay grounded" />
            <CardBody>
              <Textarea
                rows={5}
                value={campaign.practiceSceneNotes}
                onChange={(e) => setPracticeSceneNotes(e.target.value)}
                placeholder="e.g. The party just stepped into a torch-lit goblin warren. They can hear chittering ahead and smell woodsmoke."
              />
            </CardBody>
          </Card>

          {!apiKey.trim() && (
            <Card className="border-gold-600/40">
              <CardBody className="flex items-start gap-2.5 text-sm text-parchment-300/70">
                <TriangleAlert size={16} className="text-gold-400 shrink-0 mt-0.5" />
                <span>Add your Anthropic API key in <strong className="text-gold-300">Settings → AI Player Setup</strong> to bring the table to life.</span>
              </CardBody>
            </Card>
          )}
        </div>

        <Card className="flex flex-col h-[calc(100vh-220px)] min-h-[500px]">
          <CardHeader title="The Table" subtitle={campaign.practiceSceneNotes ? undefined : 'Set a scene, then say what the players see.'} />
          <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
            {messages.length === 0 && (
              <p className="text-sm text-parchment-300/40 text-center py-12">
                This is your practice table. Describe the scene, then talk to the party like you would at the table.
              </p>
            )}
            {messages.map((m) => <MessageBubble key={m.id} message={m} aiParty={campaign.aiParty} onToggleReveal={() => updatePracticeMessage(m.id, { revealed: !m.revealed })} />)}
          </div>

          <div className="border-t border-ink-600 p-3 space-y-2">
            <div className="flex items-center gap-2">
              <Label>Speaking to</Label>
              <Select value={target} onChange={(e) => setTarget(e.target.value)} className="w-auto">
                <option value="__party__">Whole Party</option>
                {activeParty.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </Select>
            </div>
            <Textarea
              rows={2}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Describe what happens, or ask the party a question... (Enter to send, Shift+Enter for a new line)"
            />
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="primary" icon={<Send size={15} />} disabled={busy || !input.trim()} onClick={handleSend}>Send</Button>
              <Button variant="secondary" icon={<Target size={15} />} disabled={busy} onClick={() => setRollOpen(true)}>Call for a Check</Button>
              <Button variant="ghost" icon={<Sparkles size={15} />} disabled={busy} onClick={requestSuggestion} className="ml-auto">
                Get DM Suggestion
              </Button>
            </div>
          </div>
        </Card>
      </div>

      <Modal open={rollOpen} onClose={() => setRollOpen(false)} title="Call for a Check">
        <div className="space-y-3">
          <div><Label>Skill / Ability</Label><Input value={rollSkill} onChange={(e) => setRollSkill(e.target.value)} placeholder="Perception, Stealth, Persuasion..." /></div>
          <div><Label>DC</Label><Input type="number" value={rollDc} onChange={(e) => setRollDc(+e.target.value || 10)} /></div>
          <p className="text-xs text-parchment-300/50">Target: {targetChar?.name ?? 'Whole party'}. A d20 will be rolled and the result fed to the party so they can react in character.</p>
          <Button variant="primary" className="w-full" icon={<Dices size={15} />} onClick={handleRollSubmit}>Roll & Continue</Button>
        </div>
      </Modal>
    </div>
  );
}

function MessageBubble({
  message, aiParty, onToggleReveal,
}: {
  message: PracticeMessage;
  aiParty: AiPartyCharacter[];
  onToggleReveal: () => void;
}) {
  if (message.speaker === 'dm') {
    return (
      <div className="flex justify-end">
        <div className="max-w-[80%] rounded-lg rounded-tr-sm border border-gold-600/40 bg-gold-500/10 px-3.5 py-2.5">
          <p className="text-[11px] uppercase tracking-wide text-gold-400/70 mb-1">You (DM)</p>
          <FormattedText text={message.text} />
        </div>
      </div>
    );
  }

  if (message.speaker === 'system') {
    return (
      <div className="flex justify-center">
        <div className="flex items-center gap-1.5 rounded-full border border-ink-600 bg-ink-800/60 px-3 py-1 text-xs text-parchment-300/60">
          <Dices size={12} className="text-gold-400/70" /> {message.text}
        </div>
      </div>
    );
  }

  if (message.speaker === 'suggestion') {
    return (
      <div className="flex justify-center">
        <div className="max-w-[85%] w-full rounded-lg border border-arcane-500/40 bg-arcane-500/[0.07] px-3.5 py-2.5">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <p className="text-[11px] uppercase tracking-wide text-arcane-400 flex items-center gap-1.5"><Sparkles size={12} /> DM Suggestion</p>
            {!message.pending && (
              <IconButton onClick={onToggleReveal} className="p-1 text-arcane-400/80 hover:text-arcane-300">
                {message.revealed ? <EyeOff size={13} /> : <Eye size={13} />}
              </IconButton>
            )}
          </div>
          {message.pending ? (
            <p className="flex items-center gap-2 text-sm text-parchment-300/50"><Loader2 size={14} className="animate-spin" /> Thinking of a suggestion...</p>
          ) : message.revealed ? (
            <FormattedText text={message.text} className="space-y-1 text-sm text-parchment-200" />
          ) : (
            <button onClick={onToggleReveal} className="relative block w-full text-left cursor-pointer">
              <div className="blur-sm select-none pointer-events-none text-sm text-parchment-200">
                <FormattedText text={message.text || 'Suggestion ready.'} />
              </div>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="rounded-full bg-ink-900/90 border border-arcane-500/50 px-3 py-1 text-xs text-arcane-300 flex items-center gap-1.5">
                  <Eye size={12} /> Click to reveal
                </span>
              </div>
            </button>
          )}
        </div>
      </div>
    );
  }

  // party
  const character = aiParty.find((c) => c.name === message.characterName);
  const color = character?.color ?? '#8a6bd8';
  return (
    <div className="flex justify-start">
      <div className="max-w-[80%] rounded-lg rounded-tl-sm border bg-ink-800/60 px-3.5 py-2.5" style={{ borderColor: `${color}66`, borderLeftColor: color, borderLeftWidth: 3 }}>
        <p className="text-[11px] uppercase tracking-wide mb-1 flex items-center gap-1.5" style={{ color }}>
          <Bot size={12} /> {message.characterName ?? 'The Party'}
        </p>
        {message.pending ? (
          <p className="flex items-center gap-2 text-sm text-parchment-300/50"><Loader2 size={14} className="animate-spin" /> Thinking...</p>
        ) : message.error ? (
          <p className="text-sm text-blood-400">{message.text}</p>
        ) : (
          <FormattedText text={message.text} />
        )}
      </div>
    </div>
  );
}
