export type Theme = 'light' | 'dark';

export interface Settings {
  theme: Theme;
  fontSize: number;
  notifications: { email: boolean; sms: boolean };
}

export const DEFAULTS: Settings = { theme: 'light', fontSize: 14, notifications: { email: true, sms: false } };

export type SettingsUpdate = {
  theme?: Theme;
  fontSize?: number;
  notifications?: Partial<Settings['notifications']>;
};

export function applyUpdate(current: Settings, update: SettingsUpdate): Settings {
  if (update.fontSize !== undefined && !(Number.isInteger(update.fontSize) && update.fontSize >= 8 && update.fontSize <= 72)) {
    throw new RangeError(`fontSize must be an integer from 8 to 72, got ${update.fontSize}`);
  }
  return {
    theme: update.theme ?? current.theme,
    fontSize: update.fontSize ?? current.fontSize,
    notifications: {
      email: update.notifications?.email ?? current.notifications.email,
      sms: update.notifications?.sms ?? current.notifications.sms,
    },
  };
}

const KEYS = ['theme', 'fontSize', 'notifications'] as const;

export function changedKeys(a: Settings, b: Settings): (keyof Settings)[] {
  return KEYS.filter((key) => {
    if (key === 'notifications') {
      return a.notifications.email !== b.notifications.email || a.notifications.sms !== b.notifications.sms;
    }
    return a[key] !== b[key];
  });
}
