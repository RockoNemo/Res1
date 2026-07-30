import type { AiPartyCharacter, Campaign, PracticeMessage } from '@/types';
import type { ChatTurn } from './anthropicClient';

function describeCharacter(c: AiPartyCharacter): string {
  return `- ${c.name}, a level ${c.level} ${c.race} ${c.class}. Playstyle: ${c.playstyle}. Quirk: ${c.quirk || 'none noted'}.`;
}

export function buildPartySystemPrompt(campaign: Campaign, addressedCharacterName?: string | null): string {
  const roster = campaign.aiParty.filter((c) => c.active);
  const rosterText = roster.length > 0 ? roster.map(describeCharacter).join('\n') : '- (no characters defined yet — invent reasonable ones on the fly)';
  const scene = campaign.practiceSceneNotes.trim() || 'No scene notes given yet — infer a reasonable fantasy adventure setting from context.';

  const focus = addressedCharacterName
    ? `The human at the keyboard (the Dungeon Master) is speaking directly to ${addressedCharacterName}. Reply ONLY in that character's voice. Do not narrate for the other party members unless ${addressedCharacterName} would naturally address them in dialogue.`
    : 'The Dungeon Master is speaking to the whole table. Reply in character for each active party member who would plausibly react, clearly labeling each character\'s dialogue/actions (e.g. "**Name:** ..."). Keep it tight — not every character needs to speak every time if it wouldn\'t make sense.';

  return `You are role-playing as a group of tabletop RPG PLAYERS at a Dungeons & Dragons table. The user is the DUNGEON MASTER, practicing their DM skills. Your job is to react and improvise IN CHARACTER the way real players would — asking questions, making plans, arguing with each other, cracking jokes, taking risky or cautious actions based on each character's personality below. You are NOT the narrator or the DM; never describe world events, NPC actions, or outcomes the DM hasn't stated. Only speak/act as the players.

PARTY ROSTER:
${rosterText}

CURRENT SCENE / CONTEXT (set by the DM):
${scene}

${focus}

Style rules:
- Stay believable and fun: real player banter, in-character dialogue, and stated intended actions ("I want to search the chest", "I ready an attack").
- When a character declares an action requiring a roll, say so plainly (e.g. "I'll try to pick the lock — what do I roll?") rather than inventing your own dice result.
- Keep responses concise (a short paragraph per speaking character, not an essay).
- Never break the fourth wall or mention that you are an AI.`;
}

export function buildSuggestionSystemPrompt(campaign: Campaign): string {
  const roster = campaign.aiParty.filter((c) => c.active).map(describeCharacter).join('\n') || '- (no characters defined yet)';
  const scene = campaign.practiceSceneNotes.trim() || 'No scene notes given.';
  return `You are a warm, encouraging Dungeon Master mentor helping someone practice running D&D games. You are NOT part of the roleplay — you are coaching the human DM directly, off to the side.

PARTY ROSTER:
${roster}

CURRENT SCENE:
${scene}

Given the conversation so far, offer a short, concrete suggestion (3-5 sentences max) for how the DM could respond to what just happened: what to narrate, what check/DC to call for, an interesting complication, or how an NPC might react. Offer ONE clear idea plus, if useful, a brief alternative twist. Do not resolve the scene for them or write dialogue as if you were the DM speaking to players — this is advice, framed as advice (e.g. "You could..." / "Consider..."). Keep it skimmable.`;
}

export function toApiTurns(messages: PracticeMessage[]): ChatTurn[] {
  const turns: ChatTurn[] = [];
  for (const m of messages) {
    if (m.speaker === 'suggestion' || m.pending || m.error) continue;
    const role: ChatTurn['role'] = m.speaker === 'party' ? 'assistant' : 'user';
    const content = m.speaker === 'system' ? `[Scene update: ${m.text}]` : m.text;
    const last = turns[turns.length - 1];
    if (last && last.role === role) {
      last.content += `\n\n${content}`;
    } else {
      turns.push({ role, content });
    }
  }
  if (turns.length > 0 && turns[0].role === 'assistant') turns.shift();
  return turns;
}
