export type ClassValue = string | number | null | undefined | false | Record<string, boolean | undefined>;

export function clsx(...values: ClassValue[]): string {
  const parts: string[] = [];
  for (const v of values) {
    if (!v) continue;
    if (typeof v === 'string' || typeof v === 'number') {
      parts.push(String(v));
    } else {
      for (const key in v) {
        if (v[key]) parts.push(key);
      }
    }
  }
  return parts.join(' ');
}
