// These types are too loose: the hidden tests' type contracts say how. Tighten them.
export type Permission = string;

export interface Entity {
  id: string;
  createdAt: Date;
}

export interface User extends Entity {
  email: string;
  displayName?: string;
}

export interface Admin extends User {
  permissions: Permission[];
}

/** A function that formats a user, carrying a label. */
export type Formatter = (user: User) => string;

export interface Headers {
  [name: string]: string | number;
}

/** The display name if it is not blank, otherwise the part of the email before "@". */
export function displayName(user: User): string {
  throw new Error('not implemented');
}

/** Admins have the permissions listed; everyone else may only read. */
export function can(user: User | Admin, permission: Permission): boolean {
  throw new Error('not implemented');
}

/** A formatter that prints "<label>: <display name>". */
export function makeFormatter(label: string): Formatter {
  throw new Error('not implemented');
}

/** Header sets combined with lower-case names; later sets win. */
export function mergeHeaders(...sets: Headers[]): Headers {
  throw new Error('not implemented');
}
