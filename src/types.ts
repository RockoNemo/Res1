export type Ability = 'str' | 'dex' | 'con' | 'int' | 'wis' | 'cha';

export interface AbilityScores {
  str: number;
  dex: number;
  con: number;
  int: number;
  wis: number;
  cha: number;
}

export type CreatureSize = 'Tiny' | 'Small' | 'Medium' | 'Large' | 'Huge' | 'Gargantuan';

export interface Monster {
  id: string;
  name: string;
  size: CreatureSize;
  type: string;
  alignment: string;
  ac: number;
  acNote?: string;
  hp: number;
  hitDice: string;
  speed: string;
  abilities: AbilityScores;
  savingThrows?: string;
  skills?: string;
  damageResistances?: string;
  damageImmunities?: string;
  conditionImmunities?: string;
  senses: string;
  languages: string;
  cr: number;
  xp: number;
  traits?: { name: string; desc: string }[];
  actions?: { name: string; desc: string }[];
  legendaryActions?: { name: string; desc: string }[];
  custom?: boolean;
  source?: string;
}

export type ConditionTag =
  | 'Blinded' | 'Charmed' | 'Deafened' | 'Frightened' | 'Grappled'
  | 'Incapacitated' | 'Invisible' | 'Paralyzed' | 'Petrified' | 'Poisoned'
  | 'Prone' | 'Restrained' | 'Stunned' | 'Unconscious' | 'Exhaustion'
  | 'Concentrating';

export interface Combatant {
  id: string;
  name: string;
  isPlayer: boolean;
  monsterId?: string;
  initiative: number;
  ac: number;
  maxHp: number;
  hp: number;
  tempHp: number;
  conditions: ConditionTag[];
  exhaustionLevel: number;
  deathSaves: { successes: number; failures: number };
  isDead: boolean;
  notes?: string;
  legendaryActionsMax?: number;
  legendaryActionsLeft?: number;
  color: string;
}

export interface CombatState {
  round: number;
  turnIndex: number;
  combatants: Combatant[];
  active: boolean;
  log: { id: string; text: string; timestamp: number }[];
}

export interface PartyMember {
  id: string;
  name: string;
  playerName?: string;
  race?: string;
  class?: string;
  level: number;
  ac?: number;
  maxHp?: number;
  passivePerception?: number;
  notes?: string;
}

export interface NPC {
  id: string;
  name: string;
  race: string;
  occupation: string;
  location?: string;
  personalityTrait: string;
  ideal: string;
  bond: string;
  flaw: string;
  voice: string;
  secret: string;
  motivation: string;
  quirk: string;
  attitude: 'Friendly' | 'Neutral' | 'Hostile' | 'Unknown';
  notes?: string;
  tags: string[];
  createdAt: number;
}

export interface WikiPage {
  id: string;
  title: string;
  category: 'Location' | 'Faction' | 'Item' | 'Event' | 'Other';
  content: string;
  tags: string[];
  createdAt: number;
  updatedAt: number;
}

export interface SessionLogEntry {
  id: string;
  sessionNumber: number;
  title: string;
  date: string;
  recap: string;
  xpAwarded: number;
  lootAwarded: string;
  attendees: string[];
  createdAt: number;
}

export interface DiceRollRecord {
  id: string;
  expression: string;
  result: number;
  breakdown: string;
  timestamp: number;
  label?: string;
}

export interface MapToken {
  id: string;
  label: string;
  color: string;
  x: number;
  y: number;
  size: number;
  combatantId?: string;
  isHostile?: boolean;
}

export interface BattleMap {
  id: string;
  name: string;
  gridSize: number;
  cols: number;
  rows: number;
  backgroundImage?: string;
  tokens: MapToken[];
  fog: boolean[];
}

export interface AiPartyCharacter {
  id: string;
  name: string;
  race: string;
  class: string;
  level: number;
  playstyle: string;
  quirk: string;
  color: string;
  active: boolean;
}

export type PracticeSpeaker = 'dm' | 'party' | 'system' | 'suggestion';

export interface PracticeMessage {
  id: string;
  speaker: PracticeSpeaker;
  characterName?: string;
  text: string;
  timestamp: number;
  revealed?: boolean;
  pending?: boolean;
  error?: boolean;
}

export interface Campaign {
  id: string;
  name: string;
  description: string;
  createdAt: number;
  party: PartyMember[];
  npcs: NPC[];
  wikiPages: WikiPage[];
  sessions: SessionLogEntry[];
  customMonsters: Monster[];
  combat: CombatState;
  maps: BattleMap[];
  activeMapId?: string;
  diceHistory: DiceRollRecord[];
  nextSessionDate?: string;
  campaignNotes?: string;
  aiParty: AiPartyCharacter[];
  practiceSceneNotes: string;
  practiceMessages: PracticeMessage[];
}
