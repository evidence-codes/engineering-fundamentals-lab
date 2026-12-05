export interface User {
  name: string;
  age: number;
  email?: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function parseUser(value: unknown): User {
  if (!isRecord(value)) throw new TypeError('user must be an object');

  const name = value.name;
  if (typeof name !== 'string' || name.trim() === '') throw new TypeError('name must be a non-empty string');

  const age = value.age;
  if (typeof age !== 'number' || !Number.isInteger(age)) throw new TypeError('age must be an integer');
  if (age < 0 || age > 150) throw new RangeError('age must be between 0 and 150');

  const email = value.email;
  if (email === undefined) return { name: name.trim(), age };
  if (typeof email !== 'string' || !email.includes('@')) throw new TypeError('email must contain @');
  return { name: name.trim(), age, email };
}
