export interface CoinResult {
  cp: number; sp: number; ep: number; gp: number; pp: number;
}

export const GEMS = {
  low: ['Azurite', 'Banded agate', 'Blue quartz', 'Eye agate', 'Hematite', 'Lapis lazuli', 'Malachite', 'Moss agate', 'Obsidian', 'Rhodochrosite', 'Tiger eye', 'Turquoise'],
  mid: ['Bloodstone', 'Carnelian', 'Chalcedony', 'Chrysoprase', 'Citrine', 'Jasper', 'Moonstone', 'Onyx', 'Quartz (rose/smoky)', 'Star rose quartz', 'Zircon'],
  high: ['Amber', 'Amethyst', 'Chrysoberyl', 'Coral', 'Garnet', 'Jade', 'Jet', 'Pearl', 'Spinel', 'Tourmaline'],
  veryHigh: ['Aquamarine', 'Peridot', 'Topaz', 'Black pearl', 'Blue spinel', 'Golden yellow topaz'],
  legendary: ['Black opal', 'Emerald', 'Fire opal', 'Opal', 'Star sapphire', 'Diamond', 'Jacinth', 'Ruby', 'Sapphire'],
};

export const ART_OBJECTS = {
  low: ['Silver ewer', 'Carved bone statuette', 'Small gold bracelet', 'Cloth-of-gold vestments', 'Black velvet mask stitched with silver thread', 'Copper chalice with silver filigree', 'Pair of engraved bone dice', 'Small mirror in a painted wooden frame'],
  mid: ['Gold ring set with bloodstones', 'Carved ivory statuette', 'Large gold bracelet', 'Silver necklace with a gemstone pendant', 'Bronze crown', 'Silk robe with gold embroidery', 'Large well-made tapestry', 'Brass mug with jade inlay'],
  high: ['Jeweled gold crown', 'Jeweled platinum ring', 'Gold statuette with ivory inlay', 'Gold-and-silver diadem with gemstones', 'Silver-plated steel longsword with a jeweled hilt', 'Gold music box'],
  veryHigh: ['Fine gold chain set with a fire opal', 'Old masterpiece painting', 'Platinum bowl set with rare gems', 'Jeweled gold crown fit for royalty', 'Ivory drinking horn with gold filigree'],
};

export const MAGIC_ITEMS = {
  common: [
    'Potion of Healing', 'Potion of Climbing', 'Cloak of Many Fashions', 'Everburning Torch', 'Boots of False Tracks',
    'Rope of Mending', 'Bag of Holding (frayed)', 'Whetstone of Minor Sharpness', 'Lantern of Steady Flame', 'Dust of Dryness',
  ],
  uncommon: [
    'Cloak of Protection', 'Boots of Elvenkind', 'Bracers of Archery', 'Wand of Magic Detection', 'Sending Stones',
    'Ring of Water Walking', 'Immovable Rod', 'Elemental Gem (fire)', 'Necklace of Adaptation', 'Quiver of Ehlonna',
    'Alchemy Jug', 'Boots of the Winterlands', 'Gauntlets of Ogre Power',
  ],
  rare: [
    'Ring of Free Action', 'Cloak of Displacement', 'Wand of Fireballs', 'Boots of Speed', 'Sword of Wounding',
    'Horn of Blasting', 'Amulet of Health', 'Rod of Rulership', 'Mantle of Spell Resistance', 'Ring of Spell Storing',
  ],
  veryRare: [
    'Staff of Frost', 'Ring of Regeneration', 'Cloak of Arachnida', 'Sword of Sharpness', 'Plate Armor of Etherealness',
    'Horn of Valhalla (silver)', 'Rod of Absorption', 'Ring of Shooting Stars',
  ],
  legendary: [
    'Vorpal Blade', 'Staff of the Magi', 'Deck of Many Things', 'Holy Avenger', 'Apparatus of the Crab',
    'Ring of Three Wishes', 'Talisman of Pure Good', 'Crown of Stars',
  ],
};

function rollDice(n: number, d: number): number {
  let total = 0;
  for (let i = 0; i < n; i++) total += Math.floor(Math.random() * d) + 1;
  return total;
}

export interface TreasureHaul {
  coins: CoinResult;
  gems: string[];
  art: string[];
  magicItems: string[];
}

export function rollIndividualTreasure(cr: number): CoinResult {
  if (cr < 5) {
    const r = rollDice(1, 100);
    if (r <= 30) return { cp: rollDice(5, 6), sp: 0, ep: 0, gp: 0, pp: 0 };
    if (r <= 60) return { cp: 0, sp: rollDice(4, 6), ep: 0, gp: 0, pp: 0 };
    if (r <= 70) return { cp: 0, sp: 0, ep: rollDice(3, 6), gp: 0, pp: 0 };
    if (r <= 95) return { cp: 0, sp: 0, ep: 0, gp: rollDice(3, 6), pp: 0 };
    return { cp: 0, sp: 0, ep: 0, gp: 0, pp: rollDice(1, 6) };
  }
  if (cr < 11) {
    const r = rollDice(1, 100);
    if (r <= 30) return { cp: 0, sp: rollDice(4, 6) * 10, ep: 0, gp: rollDice(2, 6) * 10, pp: 0 };
    if (r <= 60) return { cp: 0, sp: 0, ep: rollDice(3, 6) * 10, gp: rollDice(2, 6) * 10, pp: 0 };
    if (r <= 95) return { cp: 0, sp: 0, ep: 0, gp: rollDice(4, 6) * 10, pp: 0 };
    return { cp: 0, sp: 0, ep: 0, gp: rollDice(2, 6) * 10, pp: rollDice(3, 6) };
  }
  if (cr < 17) {
    const r = rollDice(1, 100);
    if (r <= 20) return { cp: 0, sp: 0, ep: 0, gp: rollDice(4, 6) * 100, pp: 0 };
    if (r <= 85) return { cp: 0, sp: 0, ep: 0, gp: rollDice(8, 6) * 10, pp: rollDice(2, 6) * 10 };
    return { cp: 0, sp: 0, ep: 0, gp: rollDice(3, 6) * 100, pp: rollDice(4, 6) * 10 };
  }
  const r = rollDice(1, 100);
  if (r <= 15) return { cp: 0, sp: 0, ep: 0, gp: rollDice(12, 6) * 100, pp: rollDice(2, 6) * 100 };
  if (r <= 55) return { cp: 0, sp: 0, ep: 0, gp: rollDice(8, 6) * 100, pp: rollDice(6, 6) * 100 };
  return { cp: 0, sp: 0, ep: 0, gp: rollDice(6, 6) * 100, pp: rollDice(9, 6) * 100 };
}

export function rollHoard(crTier: 'low' | 'mid' | 'high' | 'epic'): TreasureHaul {
  const coins: CoinResult = { cp: 0, sp: 0, ep: 0, gp: 0, pp: 0 };
  const gems: string[] = [];
  const art: string[] = [];
  const magicItems: string[] = [];

  const config = {
    low: { gp: rollDice(6, 6) * 100, gemTier: 'low' as const, gemChance: 0.4, gemCount: () => rollDice(2, 6), artChance: 0.2, artCount: () => rollDice(2, 4), magicChance: 0.15, magicPool: MAGIC_ITEMS.common, magicCount: 1 },
    mid: { gp: rollDice(4, 6) * 1000, gemTier: 'mid' as const, gemChance: 0.5, gemCount: () => rollDice(3, 6), artChance: 0.3, artCount: () => rollDice(2, 6), magicChance: 0.4, magicPool: [...MAGIC_ITEMS.uncommon, ...MAGIC_ITEMS.common], magicCount: rollDice(1, 3) },
    high: { gp: rollDice(4, 6) * 10000, gemTier: 'high' as const, gemChance: 0.55, gemCount: () => rollDice(3, 8), artChance: 0.45, artCount: () => rollDice(2, 6), magicChance: 0.6, magicPool: [...MAGIC_ITEMS.rare, ...MAGIC_ITEMS.uncommon], magicCount: rollDice(2, 4) },
    epic: { gp: rollDice(12, 6) * 10000, gemTier: 'legendary' as const, gemChance: 0.6, gemCount: () => rollDice(2, 8), artChance: 0.55, artCount: () => rollDice(1, 10), magicChance: 0.85, magicPool: [...MAGIC_ITEMS.legendary, ...MAGIC_ITEMS.veryRare], magicCount: rollDice(2, 4) },
  }[crTier];

  coins.gp = config.gp;
  if (Math.random() < config.gemChance) {
    const count = config.gemCount();
    for (let i = 0; i < count; i++) gems.push(GEMS[config.gemTier][Math.floor(Math.random() * GEMS[config.gemTier].length)]);
  }
  if (Math.random() < config.artChance) {
    const count = config.artCount();
    const pool = crTier === 'low' ? ART_OBJECTS.low : crTier === 'mid' ? ART_OBJECTS.mid : crTier === 'high' ? ART_OBJECTS.high : ART_OBJECTS.veryHigh;
    for (let i = 0; i < count; i++) art.push(pool[Math.floor(Math.random() * pool.length)]);
  }
  if (Math.random() < config.magicChance) {
    for (let i = 0; i < config.magicCount; i++) magicItems.push(config.magicPool[Math.floor(Math.random() * config.magicPool.length)]);
  }

  return { coins, gems, art, magicItems };
}
