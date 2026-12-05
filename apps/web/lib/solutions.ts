import 'server-only';
import type { ReferenceSolution } from '@efl/shared';
import solutions from '../generated/solutions.json';

const table = solutions as Record<string, ReferenceSolution>;
export function getSolution(exerciseId: string): ReferenceSolution | undefined {
  return Object.hasOwn(table, exerciseId) ? table[exerciseId] : undefined;
}
