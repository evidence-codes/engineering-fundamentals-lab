export function describeError(err: unknown): string {
  if (err instanceof Error) return err.message;
  if (typeof err === 'string') return err;
  if (typeof err === 'object' && err !== null && 'message' in err && typeof err.message === 'string') return err.message;
  return `Unknown error: ${String(err)}`;
}

export function firstLongWord(words: readonly string[], minLength: number): string | undefined {
  return words.find(word => word.length >= minLength);
}

export function averageOf(values: readonly number[]): number | undefined {
  if (values.length === 0) return undefined;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}
