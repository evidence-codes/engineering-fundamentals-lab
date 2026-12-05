export type BaseRecord = { id: string; title: string };
export type AuditInfo = { updatedBy: string; updatedAt: string };

export type AuditedRecord = BaseRecord | AuditInfo;

export function normaliseId(id: string | number): string {
  return String(id);
}

export function describeList(values: readonly (string | number)[]): string {
  return 'empty list';
}

export function withAudit(record: BaseRecord, by: string, at: Date): AuditedRecord {
  return record;
}
