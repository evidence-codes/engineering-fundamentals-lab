import Fastify, { type FastifyReply, type FastifyRequest } from 'fastify';
import { LIMITS, SIGNATURE_HEADER, TIMESTAMP_HEADER, assertUsableSecret, verifyBody, type RunErrorBody, type RunnerRegistry } from '@efl/shared';
import { RequestError, executeExercise, validateRunRequest, type SandboxRunner } from './execute.ts';
import { ConcurrencyGate, RateLimiter } from './queue.ts';
import { loadRegistry } from './registry.ts';
import { runInSandbox } from './sandbox.ts';

export interface RunnerOptions {
  secret: string;
  registry: RunnerRegistry;
  concurrency?: number;
  maxQueued?: number;
  perClientPerMinute?: number;
  sandbox?: SandboxRunner;
  logger?: boolean;
}

export function buildServer(options: RunnerOptions) {
  const app = Fastify({ logger: options.logger ?? false, bodyLimit: LIMITS.maxBodyBytes });
  const gate = new ConcurrencyGate(options.concurrency ?? 2, options.maxQueued ?? 16);
  const limiter = new RateLimiter(options.perClientPerMinute ?? 30, 60_000);
  const sandbox = options.sandbox ?? runInSandbox;

  // Keep the raw body so the HMAC can be verified over the exact bytes received.
  app.addContentTypeParser('application/json', { parseAs: 'string' }, (_req, body, done) => done(null, body));

  const deny = (reply: FastifyReply, status: number, body: RunErrorBody) => reply.code(status).send(body);

  app.get('/health', async () => ({ status: 'ok', exercises: Object.keys(options.registry.exercises).length, ...gate.stats }));

  app.post('/run', async (request: FastifyRequest, reply: FastifyReply) => {
    const raw = typeof request.body === 'string' ? request.body : '';
    const verdict = verifyBody(options.secret, raw, request.headers[TIMESTAMP_HEADER] as string | undefined, request.headers[SIGNATURE_HEADER] as string | undefined);
    if (!verdict.ok) {
      request.log.warn({ reason: verdict.reason }, 'rejected unauthenticated run request');
      return deny(reply, 401, { error: 'Unauthorized.', code: 'unauthorized' });
    }
    const client = String(request.headers['x-efl-client'] ?? 'anonymous').slice(0, 128);
    if (!limiter.allow(client)) return deny(reply, 429, { error: 'Too many runs. Wait a minute and try again.', code: 'rate_limited' });

    let parsed: ReturnType<typeof validateRunRequest>;
    try {
      parsed = validateRunRequest(options.registry, JSON.parse(raw));
    } catch (error) {
      if (error instanceof RequestError) return deny(reply, error.code === 'unknown_exercise' ? 404 : 400, { error: error.message, code: error.code });
      return deny(reply, 400, { error: 'Body is not valid JSON.', code: 'invalid_request' });
    }
    const result = await gate.run(() => executeExercise(parsed.exercise, parsed.code, sandbox));
    if (!result) return deny(reply, 503, { error: 'The runner is at capacity. Try again shortly.', code: 'busy' });
    request.log.info({ exerciseId: result.exerciseId, status: result.status, ms: result.durationMs }, 'run finished');
    return reply.send(result);
  });

  return app;
}

const isMain = process.argv[1] && import.meta.filename === process.argv[1];
if (isMain) {
  const secret = assertUsableSecret(process.env.RUNNER_SHARED_SECRET);
  const registry = loadRegistry();
  const app = buildServer({
    secret, registry, logger: true,
    concurrency: Number(process.env.RUNNER_CONCURRENCY || 2),
    maxQueued: Number(process.env.RUNNER_MAX_QUEUE || 16),
    perClientPerMinute: Number(process.env.RUNNER_RATE_PER_MINUTE || 30),
  });
  // Bind to loopback by default: a Docker-capable runner must never be exposed publicly.
  const host = process.env.RUNNER_HOST || '127.0.0.1';
  const port = Number(process.env.RUNNER_PORT || 4318);
  app.listen({ host, port }).then(() => {
    app.log.info(`runner listening on ${host}:${port} with ${Object.keys(registry.exercises).length} exercises`);
  }).catch(error => { app.log.error(error); process.exit(1); });
}
