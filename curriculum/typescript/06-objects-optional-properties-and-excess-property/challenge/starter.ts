export type Theme = 'light' | 'dark';

export interface Settings {
  theme: Theme;
  fontSize: number;
  notifications: { email: boolean; sms: boolean };
}

export const DEFAULTS: Settings = { theme: 'light', fontSize: 14, notifications: { email: true, sms: false } };

// TODO: precise update type; unknown keys must be rejected
export type SettingsUpdate = Record<string, unknown>;

export function applyUpdate(current: Settings, update: SettingsUpdate): Settings {
  // TODO
  return current;
}

export function changedKeys(a: Settings, b: Settings): (keyof Settings)[] {
  // TODO
  return [];
}
