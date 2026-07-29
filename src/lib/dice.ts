export interface DiceRollResult {
  total: number;
  breakdown: string;
  rolls: number[];
}

const DICE_RE = /^\s*([+-]?\d*d\d+|[+-]?\d+)(\s*[+-]\s*(\d*d\d+|\d+))*\s*$/i;
const TERM_RE = /([+-]?)\s*(\d*)d(\d+)|([+-]?)\s*(\d+)(?!d)/gi;

export function rollDie(sides: number): number {
  return Math.floor(Math.random() * sides) + 1;
}

/** Parses expressions like "2d6+3", "1d20-1", "4d8". Returns null if invalid. */
export function rollExpression(expr: string): DiceRollResult | null {
  const cleaned = expr.trim();
  if (!cleaned || !DICE_RE.test(cleaned)) return null;

  let total = 0;
  const rolls: number[] = [];
  const parts: string[] = [];
  let match: RegExpExecArray | null;
  TERM_RE.lastIndex = 0;

  while ((match = TERM_RE.exec(cleaned)) !== null) {
    const [, diceSign, diceCountRaw, diceSides, numSign, numVal] = match;
    if (diceSides) {
      const sign = diceSign === '-' ? -1 : 1;
      const count = diceCountRaw ? parseInt(diceCountRaw, 10) : 1;
      const sides = parseInt(diceSides, 10);
      const rolledValues: number[] = [];
      for (let i = 0; i < count; i++) {
        const r = rollDie(sides);
        rolledValues.push(r);
        rolls.push(r);
        total += r * sign;
      }
      parts.push(`${sign < 0 ? '-' : parts.length ? '+' : ''}${count}d${sides}[${rolledValues.join(',')}]`);
    } else if (numVal) {
      const sign = numSign === '-' ? -1 : 1;
      const val = parseInt(numVal, 10);
      total += val * sign;
      parts.push(`${sign < 0 ? '-' : parts.length ? '+' : ''}${val}`);
    }
  }

  return { total, breakdown: parts.join(' '), rolls };
}

export function rollD20(mode: 'normal' | 'advantage' | 'disadvantage' = 'normal', modifier = 0): DiceRollResult {
  const a = rollDie(20);
  if (mode === 'normal') {
    return { total: a + modifier, breakdown: `d20[${a}] ${modifier >= 0 ? '+' : ''}${modifier || ''}`.trim(), rolls: [a] };
  }
  const b = rollDie(20);
  const chosen = mode === 'advantage' ? Math.max(a, b) : Math.min(a, b);
  return {
    total: chosen + modifier,
    breakdown: `d20[${a},${b}] (${mode}) ${modifier >= 0 ? '+' : ''}${modifier || ''}`.trim(),
    rolls: [a, b],
  };
}

export const abilityModifier = (score: number): number => Math.floor((score - 10) / 2);

export const formatModifier = (mod: number): string => (mod >= 0 ? `+${mod}` : `${mod}`);
