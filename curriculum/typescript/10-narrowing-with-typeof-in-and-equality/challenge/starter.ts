export type Setting = string | number | boolean | string[] | null;
export type SettingKind = 'text' | 'number' | 'flag' | 'list' | 'unset';
export type Circle = { radius: number };
export type Rect = { width: number; height: number };

export function kindOf(value: Setting): SettingKind {
  throw new Error('not implemented');
}

export function formatSetting(value: Setting): string {
  throw new Error('not implemented');
}

export function parseSetting(raw: unknown): Setting | undefined {
  throw new Error('not implemented');
}

export function sameSetting(a: Setting, b: Setting): boolean {
  throw new Error('not implemented');
}

export function area(shape: Circle | Rect): number {
  throw new Error('not implemented');
}
