export function topScores(scores: number[], n: number): number[] {
  return scores.sort((a, b) => b - a).slice(0, n);
}

export function sortedNumbers(values: number[]): number[] {
  return values.sort();
}

export function lastItem(items: readonly string[]): string | undefined {
  return items.pop();
}

export function toPair(entry: string): [string, number] {
  const [key = '', value = ''] = entry.split('=');
  return [key, Number(value), true];
}
