import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { makeId } from '@/lib/id';
import type {
  Campaign, Combatant, DiceRollRecord, NPC, WikiPage, SessionLogEntry,
  Monster, PartyMember, BattleMap, MapToken, ConditionTag, AiPartyCharacter, PracticeMessage,
} from '@/types';

function createBlankCampaign(name: string): Campaign {
  return {
    id: makeId(),
    name,
    description: '',
    createdAt: Date.now(),
    party: [],
    npcs: [],
    wikiPages: [],
    sessions: [],
    customMonsters: [],
    combat: { round: 1, turnIndex: 0, combatants: [], active: false, log: [] },
    maps: [],
    diceHistory: [],
    aiParty: [],
    practiceSceneNotes: '',
    practiceMessages: [],
  };
}

function withPracticeDefaults(c: Campaign): Campaign {
  return {
    ...c,
    aiParty: c.aiParty ?? [],
    practiceSceneNotes: c.practiceSceneNotes ?? '',
    practiceMessages: c.practiceMessages ?? [],
  };
}

interface CampaignStoreState {
  campaigns: Campaign[];
  activeCampaignId: string | null;

  // campaign management
  createCampaign: (name: string, description?: string) => string;
  deleteCampaign: (id: string) => void;
  setActiveCampaign: (id: string) => void;
  updateCampaign: (id: string, patch: Partial<Campaign>) => void;
  importState: (data: { campaigns: Campaign[]; activeCampaignId: string | null }) => void;

  // party
  addPartyMember: (member: Omit<PartyMember, 'id'>) => void;
  updatePartyMember: (id: string, patch: Partial<PartyMember>) => void;
  removePartyMember: (id: string) => void;

  // combat
  addCombatant: (c: Omit<Combatant, 'id'>) => void;
  removeCombatant: (id: string) => void;
  updateCombatant: (id: string, patch: Partial<Combatant>) => void;
  reorderCombatants: (orderedIds: string[]) => void;
  nextTurn: () => void;
  prevTurn: () => void;
  resetCombat: () => void;
  toggleCondition: (id: string, condition: ConditionTag) => void;
  sortInitiative: () => void;
  addCombatLog: (text: string) => void;

  // npcs
  addNpc: (npc: Omit<NPC, 'id' | 'createdAt'>) => void;
  updateNpc: (id: string, patch: Partial<NPC>) => void;
  removeNpc: (id: string) => void;

  // wiki
  addWikiPage: (page: Omit<WikiPage, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateWikiPage: (id: string, patch: Partial<WikiPage>) => void;
  removeWikiPage: (id: string) => void;

  // sessions
  addSession: (session: Omit<SessionLogEntry, 'id' | 'createdAt'>) => void;
  updateSession: (id: string, patch: Partial<SessionLogEntry>) => void;
  removeSession: (id: string) => void;

  // custom monsters
  addCustomMonster: (monster: Omit<Monster, 'id'>) => void;
  removeCustomMonster: (id: string) => void;

  // maps
  addMap: (map: Omit<BattleMap, 'id'>) => string;
  updateMap: (id: string, patch: Partial<BattleMap>) => void;
  removeMap: (id: string) => void;
  setActiveMap: (id: string) => void;
  addToken: (mapId: string, token: Omit<MapToken, 'id'>) => void;
  updateToken: (mapId: string, tokenId: string, patch: Partial<MapToken>) => void;
  removeToken: (mapId: string, tokenId: string) => void;

  // dice
  addDiceRoll: (roll: Omit<DiceRollRecord, 'id' | 'timestamp'>) => void;
  clearDiceHistory: () => void;

  // AI party practice
  setAiParty: (party: AiPartyCharacter[]) => void;
  updateAiPartyMember: (id: string, patch: Partial<AiPartyCharacter>) => void;
  setPracticeSceneNotes: (notes: string) => void;
  addPracticeMessage: (message: Omit<PracticeMessage, 'id' | 'timestamp'>) => string;
  updatePracticeMessage: (id: string, patch: Partial<PracticeMessage>) => void;
  clearPracticeMessages: () => void;
}

function withActiveCampaign(
  campaigns: Campaign[],
  activeCampaignId: string | null,
  updater: (c: Campaign) => Campaign,
): Campaign[] {
  return campaigns.map((c) => (c.id === activeCampaignId ? updater(c) : c));
}

export const useCampaignStore = create<CampaignStoreState>()(
  persist(
    (set) => ({
      campaigns: [createBlankCampaign('My First Campaign')],
      activeCampaignId: null,

      createCampaign: (name, description = '') => {
        const campaign = createBlankCampaign(name);
        campaign.description = description;
        set((state) => ({ campaigns: [...state.campaigns, campaign], activeCampaignId: campaign.id }));
        return campaign.id;
      },
      deleteCampaign: (id) => set((state) => {
        const campaigns = state.campaigns.filter((c) => c.id !== id);
        const activeCampaignId = state.activeCampaignId === id ? (campaigns[0]?.id ?? null) : state.activeCampaignId;
        return { campaigns, activeCampaignId };
      }),
      setActiveCampaign: (id) => set({ activeCampaignId: id }),
      updateCampaign: (id, patch) => set((state) => ({
        campaigns: state.campaigns.map((c) => (c.id === id ? { ...c, ...patch } : c)),
      })),
      importState: (data) => set({ campaigns: data.campaigns, activeCampaignId: data.activeCampaignId }),

      addPartyMember: (member) => set((state) => ({
        campaigns: withActiveCampaign(state.campaigns, state.activeCampaignId, (c) => ({
          ...c, party: [...c.party, { ...member, id: makeId() }],
        })),
      })),
      updatePartyMember: (id, patch) => set((state) => ({
        campaigns: withActiveCampaign(state.campaigns, state.activeCampaignId, (c) => ({
          ...c, party: c.party.map((p) => (p.id === id ? { ...p, ...patch } : p)),
        })),
      })),
      removePartyMember: (id) => set((state) => ({
        campaigns: withActiveCampaign(state.campaigns, state.activeCampaignId, (c) => ({
          ...c, party: c.party.filter((p) => p.id !== id),
        })),
      })),

      addCombatant: (combatant) => set((state) => ({
        campaigns: withActiveCampaign(state.campaigns, state.activeCampaignId, (c) => ({
          ...c, combat: { ...c.combat, combatants: [...c.combat.combatants, { ...combatant, id: makeId() }] },
        })),
      })),
      removeCombatant: (id) => set((state) => ({
        campaigns: withActiveCampaign(state.campaigns, state.activeCampaignId, (c) => ({
          ...c, combat: { ...c.combat, combatants: c.combat.combatants.filter((cb) => cb.id !== id) },
        })),
      })),
      updateCombatant: (id, patch) => set((state) => ({
        campaigns: withActiveCampaign(state.campaigns, state.activeCampaignId, (c) => ({
          ...c, combat: { ...c.combat, combatants: c.combat.combatants.map((cb) => (cb.id === id ? { ...cb, ...patch } : cb)) },
        })),
      })),
      reorderCombatants: (orderedIds) => set((state) => ({
        campaigns: withActiveCampaign(state.campaigns, state.activeCampaignId, (c) => {
          const byId = new Map(c.combat.combatants.map((cb) => [cb.id, cb]));
          const reordered = orderedIds.map((id) => byId.get(id)!).filter(Boolean);
          return { ...c, combat: { ...c.combat, combatants: reordered } };
        }),
      })),
      nextTurn: () => set((state) => ({
        campaigns: withActiveCampaign(state.campaigns, state.activeCampaignId, (c) => {
          const count = c.combat.combatants.length;
          if (count === 0) return c;
          let nextIndex = c.combat.turnIndex + 1;
          let round = c.combat.round;
          if (nextIndex >= count) {
            nextIndex = 0;
            round += 1;
          }
          return { ...c, combat: { ...c.combat, turnIndex: nextIndex, round, active: true } };
        }),
      })),
      prevTurn: () => set((state) => ({
        campaigns: withActiveCampaign(state.campaigns, state.activeCampaignId, (c) => {
          const count = c.combat.combatants.length;
          if (count === 0) return c;
          let prevIndex = c.combat.turnIndex - 1;
          let round = c.combat.round;
          if (prevIndex < 0) {
            prevIndex = count - 1;
            round = Math.max(1, round - 1);
          }
          return { ...c, combat: { ...c.combat, turnIndex: prevIndex, round } };
        }),
      })),
      resetCombat: () => set((state) => ({
        campaigns: withActiveCampaign(state.campaigns, state.activeCampaignId, (c) => ({
          ...c, combat: { round: 1, turnIndex: 0, combatants: [], active: false, log: [] },
        })),
      })),
      toggleCondition: (id, condition) => set((state) => ({
        campaigns: withActiveCampaign(state.campaigns, state.activeCampaignId, (c) => ({
          ...c,
          combat: {
            ...c.combat,
            combatants: c.combat.combatants.map((cb) => {
              if (cb.id !== id) return cb;
              const has = cb.conditions.includes(condition);
              return { ...cb, conditions: has ? cb.conditions.filter((cond) => cond !== condition) : [...cb.conditions, condition] };
            }),
          },
        })),
      })),
      sortInitiative: () => set((state) => ({
        campaigns: withActiveCampaign(state.campaigns, state.activeCampaignId, (c) => ({
          ...c, combat: { ...c.combat, combatants: [...c.combat.combatants].sort((a, b) => b.initiative - a.initiative) },
        })),
      })),
      addCombatLog: (text) => set((state) => ({
        campaigns: withActiveCampaign(state.campaigns, state.activeCampaignId, (c) => ({
          ...c, combat: { ...c.combat, log: [{ id: makeId(), text, timestamp: Date.now() }, ...c.combat.log].slice(0, 100) },
        })),
      })),

      addNpc: (npc) => set((state) => ({
        campaigns: withActiveCampaign(state.campaigns, state.activeCampaignId, (c) => ({
          ...c, npcs: [{ ...npc, id: makeId(), createdAt: Date.now() }, ...c.npcs],
        })),
      })),
      updateNpc: (id, patch) => set((state) => ({
        campaigns: withActiveCampaign(state.campaigns, state.activeCampaignId, (c) => ({
          ...c, npcs: c.npcs.map((n) => (n.id === id ? { ...n, ...patch } : n)),
        })),
      })),
      removeNpc: (id) => set((state) => ({
        campaigns: withActiveCampaign(state.campaigns, state.activeCampaignId, (c) => ({
          ...c, npcs: c.npcs.filter((n) => n.id !== id),
        })),
      })),

      addWikiPage: (page) => set((state) => ({
        campaigns: withActiveCampaign(state.campaigns, state.activeCampaignId, (c) => ({
          ...c, wikiPages: [{ ...page, id: makeId(), createdAt: Date.now(), updatedAt: Date.now() }, ...c.wikiPages],
        })),
      })),
      updateWikiPage: (id, patch) => set((state) => ({
        campaigns: withActiveCampaign(state.campaigns, state.activeCampaignId, (c) => ({
          ...c, wikiPages: c.wikiPages.map((p) => (p.id === id ? { ...p, ...patch, updatedAt: Date.now() } : p)),
        })),
      })),
      removeWikiPage: (id) => set((state) => ({
        campaigns: withActiveCampaign(state.campaigns, state.activeCampaignId, (c) => ({
          ...c, wikiPages: c.wikiPages.filter((p) => p.id !== id),
        })),
      })),

      addSession: (session) => set((state) => ({
        campaigns: withActiveCampaign(state.campaigns, state.activeCampaignId, (c) => ({
          ...c, sessions: [{ ...session, id: makeId(), createdAt: Date.now() }, ...c.sessions],
        })),
      })),
      updateSession: (id, patch) => set((state) => ({
        campaigns: withActiveCampaign(state.campaigns, state.activeCampaignId, (c) => ({
          ...c, sessions: c.sessions.map((s) => (s.id === id ? { ...s, ...patch } : s)),
        })),
      })),
      removeSession: (id) => set((state) => ({
        campaigns: withActiveCampaign(state.campaigns, state.activeCampaignId, (c) => ({
          ...c, sessions: c.sessions.filter((s) => s.id !== id),
        })),
      })),

      addCustomMonster: (monster) => set((state) => ({
        campaigns: withActiveCampaign(state.campaigns, state.activeCampaignId, (c) => ({
          ...c, customMonsters: [{ ...monster, id: makeId(), custom: true }, ...c.customMonsters],
        })),
      })),
      removeCustomMonster: (id) => set((state) => ({
        campaigns: withActiveCampaign(state.campaigns, state.activeCampaignId, (c) => ({
          ...c, customMonsters: c.customMonsters.filter((m) => m.id !== id),
        })),
      })),

      addMap: (map) => {
        const id = makeId();
        set((state) => ({
          campaigns: withActiveCampaign(state.campaigns, state.activeCampaignId, (c) => ({
            ...c, maps: [...c.maps, { ...map, id }], activeMapId: id,
          })),
        }));
        return id;
      },
      updateMap: (id, patch) => set((state) => ({
        campaigns: withActiveCampaign(state.campaigns, state.activeCampaignId, (c) => ({
          ...c, maps: c.maps.map((m) => (m.id === id ? { ...m, ...patch } : m)),
        })),
      })),
      removeMap: (id) => set((state) => ({
        campaigns: withActiveCampaign(state.campaigns, state.activeCampaignId, (c) => ({
          ...c, maps: c.maps.filter((m) => m.id !== id), activeMapId: c.activeMapId === id ? undefined : c.activeMapId,
        })),
      })),
      setActiveMap: (id) => set((state) => ({
        campaigns: withActiveCampaign(state.campaigns, state.activeCampaignId, (c) => ({ ...c, activeMapId: id })),
      })),
      addToken: (mapId, token) => set((state) => ({
        campaigns: withActiveCampaign(state.campaigns, state.activeCampaignId, (c) => ({
          ...c, maps: c.maps.map((m) => (m.id === mapId ? { ...m, tokens: [...m.tokens, { ...token, id: makeId() }] } : m)),
        })),
      })),
      updateToken: (mapId, tokenId, patch) => set((state) => ({
        campaigns: withActiveCampaign(state.campaigns, state.activeCampaignId, (c) => ({
          ...c, maps: c.maps.map((m) => (m.id === mapId ? { ...m, tokens: m.tokens.map((t) => (t.id === tokenId ? { ...t, ...patch } : t)) } : m)),
        })),
      })),
      removeToken: (mapId, tokenId) => set((state) => ({
        campaigns: withActiveCampaign(state.campaigns, state.activeCampaignId, (c) => ({
          ...c, maps: c.maps.map((m) => (m.id === mapId ? { ...m, tokens: m.tokens.filter((t) => t.id !== tokenId) } : m)),
        })),
      })),

      addDiceRoll: (roll) => set((state) => ({
        campaigns: withActiveCampaign(state.campaigns, state.activeCampaignId, (c) => ({
          ...c, diceHistory: [{ ...roll, id: makeId(), timestamp: Date.now() }, ...c.diceHistory].slice(0, 200),
        })),
      })),
      clearDiceHistory: () => set((state) => ({
        campaigns: withActiveCampaign(state.campaigns, state.activeCampaignId, (c) => ({ ...c, diceHistory: [] })),
      })),

      setAiParty: (party) => set((state) => ({
        campaigns: withActiveCampaign(state.campaigns, state.activeCampaignId, (c) => ({ ...c, aiParty: party })),
      })),
      updateAiPartyMember: (id, patch) => set((state) => ({
        campaigns: withActiveCampaign(state.campaigns, state.activeCampaignId, (c) => ({
          ...c, aiParty: c.aiParty.map((m) => (m.id === id ? { ...m, ...patch } : m)),
        })),
      })),
      setPracticeSceneNotes: (notes) => set((state) => ({
        campaigns: withActiveCampaign(state.campaigns, state.activeCampaignId, (c) => ({ ...c, practiceSceneNotes: notes })),
      })),
      addPracticeMessage: (message) => {
        const id = makeId();
        set((state) => ({
          campaigns: withActiveCampaign(state.campaigns, state.activeCampaignId, (c) => ({
            ...c, practiceMessages: [...c.practiceMessages, { ...message, id, timestamp: Date.now() }],
          })),
        }));
        return id;
      },
      updatePracticeMessage: (id, patch) => set((state) => ({
        campaigns: withActiveCampaign(state.campaigns, state.activeCampaignId, (c) => ({
          ...c, practiceMessages: c.practiceMessages.map((m) => (m.id === id ? { ...m, ...patch } : m)),
        })),
      })),
      clearPracticeMessages: () => set((state) => ({
        campaigns: withActiveCampaign(state.campaigns, state.activeCampaignId, (c) => ({ ...c, practiceMessages: [] })),
      })),
    }),
    {
      name: 'ultimate-dm-companion-storage',
      version: 2,
      migrate: (persisted) => {
        const state = persisted as { campaigns: Campaign[]; activeCampaignId: string | null };
        return { ...state, campaigns: state.campaigns.map(withPracticeDefaults) };
      },
      onRehydrateStorage: () => (state) => {
        if (!state) return;
        state.campaigns = state.campaigns.map(withPracticeDefaults);
        if (!state.activeCampaignId && state.campaigns.length > 0) {
          state.activeCampaignId = state.campaigns[0].id;
        }
      },
    },
  ),
);

export const useActiveCampaign = (): Campaign | undefined => {
  const campaigns = useCampaignStore((s) => s.campaigns);
  const activeCampaignId = useCampaignStore((s) => s.activeCampaignId);
  return campaigns.find((c) => c.id === activeCampaignId) ?? campaigns[0];
};

export { createBlankCampaign };
