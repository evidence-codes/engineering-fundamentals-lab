export interface User {
  name: string;
  age: number;
  email?: string;
}

export function parseUser(value: unknown): User {
  // TODO: verify the shape at runtime and return a trusted User.
  throw new Error('not implemented');
}
