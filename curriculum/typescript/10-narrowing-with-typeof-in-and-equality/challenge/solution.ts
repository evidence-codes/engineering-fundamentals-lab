export type Setting = string | number | boolean | string[] | null;
export type SettingKind = 'text' | 'number' | 'flag' | 'list' | 'unset';
export type Circle = { radius: number };
export type Rect = { width: number; height: number };

export function kindOf(value: Setting): SettingKind {
  if (value === null) return 'unset';
  if (Array.isArray(value)) return 'list';
  switch (typeof value) {
    case 'string': return 'text';
    case 'number': return 'number';
    case 'boolean': return 'flag';
  }
}

export function formatSetting(value: Setting): string {
  if (value === null) return 'unset';
  if (Array.isArray(value)) return value.length === 0 ? '(empty)' : value.join(', ');
  if (typeof value === 'string') return `"${value}"`;
  if (typeof value === 'boolean') return value ? 'on' : 'off';
  return String(value);
}

export function parseSetting(raw: unknown): Setting | undefined {
  if (raw === null || typeof raw === 'string' || typeof raw === 'boolean') return raw;
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : undefined;
  if (Array.isArray(raw) && raw.every(item => typeof item === 'string')) return raw;
  return undefined;
}

export function sameSetting(a: Setting, b: Setting): boolean {
  if (Array.isArray(a) && Array.isArray(b)) {
    return a.length === b.length && a.every((item, i) => item === b[i]);
  }
  return a === b;
}

export function area(shape: Circle | Rect): number {
  if ('radius' in shape) return Math.PI * shape.radius ** 2;
  return shape.width * shape.height;
}
