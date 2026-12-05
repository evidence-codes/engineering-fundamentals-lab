export type BaseRecord = { id: string; title: string };
export type AuditInfo = { updatedBy: string; updatedAt: string };

export type AuditedRecord = BaseRecord & AuditInfo;

export function normaliseId(id: string | number): string {
  if (typeof id === 'number') {
    if (!Number.isSafeInteger(id) || id < 0) throw new RangeError(`id must be a non-negative integer, got ${id}`);
    return String(id);
  }
  const clean = id.trim().toLowerCase();
  if (clean === '') throw new TypeError('id must not be blank');
  return clean;
}

function plural(count: number, word: string): string {
  return `${count} ${word}${count === 1 ? '' : 's'}`;
}

export function describeList(values: readonly string[] | readonly number[]): string {
  if (values.length === 0) return 'empty list';
  if (typeof values[0] === 'number') {
    const numbers = values as readonly number[];
    const sum = numbers.reduce((total, n) => total + n, 0);
    return `${plural(numbers.length, 'number')} totalling ${sum}`;
  }
  const strings = values as readonly string[];
  return `${plural(strings.length, 'string')}: ${strings.join(', ')}`;
}

export function withAudit(record: BaseRecord, by: string, at: Date): AuditedRecord {
  const updatedBy = by.trim();
  if (updatedBy === '') throw new TypeError('updatedBy must not be blank');
  return { ...record, updatedBy, updatedAt: at.toISOString() };
}
