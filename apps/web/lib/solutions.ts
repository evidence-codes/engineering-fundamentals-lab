import 'server-only';
import solutions from '../generated/solutions.json';

const table = solutions as Record<string, string>;
export function getSolution(exerciseId: string): string | undefined {
  return Object.hasOwn(table, exerciseId) ? table[exerciseId] : undefined;
}
