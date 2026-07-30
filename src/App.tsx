import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { Dashboard } from '@/pages/Dashboard';
import { InitiativeTracker } from '@/pages/InitiativeTracker';
import { EncounterBuilder } from '@/pages/EncounterBuilder';
import { Bestiary } from '@/pages/Bestiary';
import { NpcGenerator } from '@/pages/NpcGenerator';
import { LootGenerator } from '@/pages/LootGenerator';
import { BattleMapPage } from '@/pages/BattleMapPage';
import { SessionJournal } from '@/pages/SessionJournal';
import { WorldWiki } from '@/pages/WorldWiki';
import { RandomTablesPage } from '@/pages/RandomTablesPage';
import { RulesReference } from '@/pages/RulesReference';
import { PlayerPracticePage } from '@/pages/PlayerPracticePage';
import { SettingsPage } from '@/pages/SettingsPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={<Dashboard />} />
          <Route path="initiative" element={<InitiativeTracker />} />
          <Route path="encounters" element={<EncounterBuilder />} />
          <Route path="bestiary" element={<Bestiary />} />
          <Route path="npcs" element={<NpcGenerator />} />
          <Route path="loot" element={<LootGenerator />} />
          <Route path="map" element={<BattleMapPage />} />
          <Route path="journal" element={<SessionJournal />} />
          <Route path="wiki" element={<WorldWiki />} />
          <Route path="tables" element={<RandomTablesPage />} />
          <Route path="rules" element={<RulesReference />} />
          <Route path="practice" element={<PlayerPracticePage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
