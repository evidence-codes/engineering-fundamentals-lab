export function topScores(scores: number[], n: number): number[] {
  return scores.toSorted((a, b) => b - a).slice(0, n);
}

export function sortedNumbers(values: number[]): number[] {
  return values.toSorted((a, b) => a - b);
}

export function lastItem(items: readonly string[]): string | undefined {
  return items.at(-1);
}

export function toPair(entry: string): [string, number] {
  const [key = '', value = ''] = entry.split('=');
  return [key, Number(value)];
}
