import {
  LayoutDashboard, Swords, Target, BookOpen, Users, Gem, Map as MapIcon,
  ScrollText, Landmark, Dices, BookMarked, Settings, Drama,
} from 'lucide-react';
import type { ComponentType } from 'react';

export interface NavItem {
  to: string;
  label: string;
  icon: ComponentType<{ size?: number; className?: string }>;
}

export const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/initiative', label: 'Initiative Tracker', icon: Swords },
  { to: '/encounters', label: 'Encounter Builder', icon: Target },
  { to: '/bestiary', label: 'Bestiary', icon: BookOpen },
  { to: '/npcs', label: 'NPC Generator', icon: Users },
  { to: '/loot', label: 'Loot & Treasure', icon: Gem },
  { to: '/map', label: 'Battle Map', icon: MapIcon },
  { to: '/journal', label: 'Session Journal', icon: ScrollText },
  { to: '/wiki', label: 'World Wiki', icon: Landmark },
  { to: '/tables', label: 'Random Tables', icon: Dices },
  { to: '/rules', label: 'Rules Reference', icon: BookMarked },
  { to: '/practice', label: 'Player Practice', icon: Drama },
  { to: '/settings', label: 'Settings', icon: Settings },
];
