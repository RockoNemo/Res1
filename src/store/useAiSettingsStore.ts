import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AiSettingsState {
  apiKey: string;
  model: string;
  setApiKey: (key: string) => void;
  setModel: (model: string) => void;
}

export const DEFAULT_MODEL = 'claude-sonnet-4-5-20250929';

export const useAiSettingsStore = create<AiSettingsState>()(
  persist(
    (set) => ({
      apiKey: '',
      model: DEFAULT_MODEL,
      setApiKey: (apiKey) => set({ apiKey }),
      setModel: (model) => set({ model }),
    }),
    { name: 'ultimate-dm-companion-ai-settings' },
  ),
);
