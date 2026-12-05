import 'server-only';
import { assertUsableSecret } from '@efl/shared';

export function runnerConfig() {
  return {
    url: process.env.RUNNER_URL || 'http://127.0.0.1:4318',
    secret: assertUsableSecret(process.env.RUNNER_SHARED_SECRET),
  };
}
