import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { EXERCISE_ID_PATTERN, type RegistryExercise, type RunnerRegistry } from '@efl/shared';

export function loadRegistry(path = process.env.RUNNER_REGISTRY || resolve(import.meta.dirname, '../generated/registry.json')): RunnerRegistry {
  let registry: RunnerRegistry;
  try {
    registry = JSON.parse(readFileSync(path, 'utf8')) as RunnerRegistry;
  } catch (error) {
    throw new Error(`Could not load the exercise registry at ${path}. Run "npm run curriculum:build" first. (${(error as Error).message})`);
  }
  for (const [id, exercise] of Object.entries(registry.exercises)) {
    if (!EXERCISE_ID_PATTERN.test(id) || exercise.id !== id) throw new Error(`Registry entry ${id} has an invalid id.`);
    if (!['go', 'rust', 'typescript'].includes(exercise.language)) throw new Error(`Registry entry ${id} has an unsupported language.`);
  }
  return registry;
}

export function lookup(registry: RunnerRegistry, id: unknown): RegistryExercise | undefined {
  if (typeof id !== 'string' || !EXERCISE_ID_PATTERN.test(id)) return undefined;
  return Object.hasOwn(registry.exercises, id) ? registry.exercises[id] : undefined;
}
