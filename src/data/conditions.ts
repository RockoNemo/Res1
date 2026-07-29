export interface ConditionInfo {
  name: string;
  summary: string;
  effects: string[];
}

export const CONDITIONS: ConditionInfo[] = [
  {
    name: 'Blinded',
    summary: 'Cannot see; automatically fails sight-based checks.',
    effects: [
      'Fails any ability check that requires sight.',
      'Attack rolls against the creature have advantage.',
      "The creature's attack rolls have disadvantage.",
    ],
  },
  {
    name: 'Charmed',
    summary: 'Cannot harm the charmer; charmer has social edge.',
    effects: [
      'Cannot attack the charmer or target them with harmful abilities.',
      'The charmer has advantage on social checks against the creature.',
    ],
  },
  {
    name: 'Deafened',
    summary: 'Cannot hear; automatically fails hearing-based checks.',
    effects: ['Fails any ability check that requires hearing.'],
  },
  {
    name: 'Exhaustion',
    summary: 'Cumulative levels of fatigue with escalating penalties.',
    effects: [
      'Level 1: Disadvantage on ability checks.',
      'Level 2: Speed halved.',
      'Level 3: Disadvantage on attack rolls and saving throws.',
      'Level 4: Hit point maximum halved.',
      'Level 5: Speed reduced to 0.',
      'Level 6: Death.',
    ],
  },
  {
    name: 'Frightened',
    summary: 'Cannot approach the source of fear; shaken focus.',
    effects: [
      'Disadvantage on ability checks and attack rolls while the source of fear is in line of sight.',
      "Cannot willingly move closer to the source of its fear.",
    ],
  },
  {
    name: 'Grappled',
    summary: 'Speed reduced to 0; ends if grappler is incapacitated.',
    effects: [
      'Speed becomes 0 and cannot benefit from any speed bonus.',
      'Ends if the grappler is incapacitated or moved out of reach.',
    ],
  },
  {
    name: 'Incapacitated',
    summary: 'Cannot take actions or reactions.',
    effects: ['Cannot take actions or reactions.'],
  },
  {
    name: 'Invisible',
    summary: 'Impossible to see without special means.',
    effects: [
      'Considered heavily obscured for the purpose of hiding.',
      'Attack rolls against the creature have disadvantage.',
      "The creature's attack rolls have advantage.",
    ],
  },
  {
    name: 'Paralyzed',
    summary: 'Incapacitated and unable to move or speak.',
    effects: [
      'Incapacitated and cannot move or speak.',
      'Automatically fails Strength and Dexterity saving throws.',
      'Attack rolls against the creature have advantage.',
      'Any hit that lands is a critical hit if the attacker is within 5 feet.',
    ],
  },
  {
    name: 'Petrified',
    summary: 'Transformed to solid substance; suspended awareness.',
    effects: [
      'Incapacitated, cannot move or speak, and is unaware of surroundings.',
      'Attack rolls against the creature have advantage.',
      'Automatically fails Strength and Dexterity saving throws.',
      'Resistance to all damage; immune to poison and disease.',
    ],
  },
  {
    name: 'Poisoned',
    summary: 'Sickened and impaired.',
    effects: ['Disadvantage on attack rolls and ability checks.'],
  },
  {
    name: 'Prone',
    summary: 'Lying on the ground.',
    effects: [
      'Only movement option is to crawl unless it stands up.',
      'Disadvantage on attack rolls.',
      'Attacks against the creature have advantage if the attacker is within 5 feet, otherwise disadvantage.',
    ],
  },
  {
    name: 'Restrained',
    summary: 'Movement locked; combat disadvantage both ways.',
    effects: [
      'Speed becomes 0 and cannot benefit from any speed bonus.',
      'Attack rolls against the creature have advantage; its own attack rolls have disadvantage.',
      'Disadvantage on Dexterity saving throws.',
    ],
  },
  {
    name: 'Stunned',
    summary: 'Incapacitated, cannot move, can speak falteringly.',
    effects: [
      'Incapacitated, cannot move, and can speak only falteringly.',
      'Automatically fails Strength and Dexterity saving throws.',
      'Attack rolls against the creature have advantage.',
    ],
  },
  {
    name: 'Unconscious',
    summary: 'Incapacitated, unaware, and prone.',
    effects: [
      'Incapacitated, cannot move or speak, and is unaware of surroundings.',
      'Drops whatever it is holding and falls prone.',
      'Automatically fails Strength and Dexterity saving throws.',
      'Attack rolls against the creature have advantage.',
      'Any hit that lands is a critical hit if the attacker is within 5 feet.',
    ],
  },
  {
    name: 'Concentrating',
    summary: 'Maintaining a spell effect; can be broken.',
    effects: [
      'Broken by casting another concentration spell.',
      'A creature must make a Constitution save (DC 10 or half damage taken, whichever is higher) when it takes damage or lose the effect.',
    ],
  },
];

export const RESTING_RULES = {
  shortRest: 'At least 1 hour. Spend Hit Dice to regain HP; some class features recharge.',
  longRest: 'At least 8 hours (up to 2 hours can be light activity). Regain all HP and half of spent Hit Dice. Can only benefit from one long rest per 24 hours, and must have at least 1 HP at the start.',
};

export const COVER_RULES = [
  { name: 'Half Cover', bonus: '+2 AC and Dexterity saves', example: 'Low wall, furniture, another creature' },
  { name: 'Three-Quarters Cover', bonus: '+5 AC and Dexterity saves', example: 'Arrow slit, thick tree trunk' },
  { name: 'Total Cover', bonus: 'Cannot be targeted directly', example: 'Fully behind a solid obstruction' },
];

export const DC_GUIDELINES = [
  { difficulty: 'Very Easy', dc: 5 },
  { difficulty: 'Easy', dc: 10 },
  { difficulty: 'Medium', dc: 15 },
  { difficulty: 'Hard', dc: 20 },
  { difficulty: 'Very Hard', dc: 25 },
  { difficulty: 'Nearly Impossible', dc: 30 },
];
