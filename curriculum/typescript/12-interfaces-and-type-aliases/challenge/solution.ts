export type Permission = 'read' | 'write' | 'delete';

export interface Entity {
  readonly id: string;
  readonly createdAt: Date;
}

export interface User extends Entity {
  email: string;
  displayName?: string;
}

export interface Admin extends User {
  readonly permissions: readonly Permission[];
}

/** A function that formats a user, carrying a label. */
export interface Formatter {
  (user: User): string;
  readonly label: string;
}

export interface Headers {
  [name: string]: string;
}

/** The display name if it is not blank, otherwise the part of the email before "@". */
export function displayName(user: User): string {
  const name = user.displayName?.trim();
  return name ? name : user.email.split('@')[0];
}

/** Admins have the permissions listed; everyone else may only read. */
export function can(user: User | Admin, permission: Permission): boolean {
  if ('permissions' in user) return user.permissions.includes(permission);
  return permission === 'read';
}

/** A formatter that prints "<label>: <display name>". */
export function makeFormatter(label: string): Formatter {
  const format = (user: User) => `${label}: ${displayName(user)}`;
  return Object.assign(format, { label });
}

/** Header sets combined with lower-case names; later sets win. */
export function mergeHeaders(...sets: Headers[]): Headers {
  const merged: Headers = {};
  for (const set of sets) {
    for (const [name, value] of Object.entries(set)) merged[name.toLowerCase()] = value;
  }
  return merged;
}
