---
id: nest-03
title: CLI, application bootstrap, and configuration
minutes: 60
prerequisites: [nest-02]
status: draft
---

## Objectives

- Trace startup from `main.ts` through `NestFactory.create`, global configuration and `app.init()`/`listen()`.
- Separate *creating and configuring* the application from *listening*, so tests boot exactly the configuration production uses.
- Parse and validate configuration from environment variables once, at startup, and fail fast with every problem reported.
- Provide configuration to the rest of the application through the DI container instead of reading `process.env` throughout the code.

## Recall before reading

- From lesson 1: how would you make a plain value such as a port number injectable into a service?
- From TypeScript lesson 3: what type does `process.env.PORT` have, and what does `Number('80a')` return?
- Where have you seen a service that "worked on my machine" fail in another environment because of configuration?

## Why this matters

Configuration bugs rarely look like configuration bugs. A port read as the string `"8080"` turns `port + 1` into `"80801"`. A missing variable becomes `undefined`, which becomes `NaN`, which becomes a server listening on a random port. A global prefix registered in the wrong order silently serves routes at the wrong path. Each of these is avoided by the same discipline: one function parses and validates all configuration at startup, the result is injected where needed, and the application is assembled by one bootstrap function that both `main.ts` and the tests call.

## Explanation

### The Nest CLI

`npm i -g @nestjs/cli` then `nest new api` scaffolds a project: `src/main.ts`, `src/app.module.ts`, a controller, a service and test setup. `nest generate module orders` (or `nest g mo orders`), `nest g controller orders` and `nest g service orders` create files *and* register them in the nearest module. `nest start --watch` compiles and restarts on change. The CLI is a convenience: everything it generates is ordinary TypeScript you could write by hand, which is what this IDE does.

### What `main.ts` does

```ts
async function bootstrap() {
  const app = await NestFactory.create(AppModule);   // builds the DI container and modules
  app.setGlobalPrefix('api');                        // configure BEFORE routes are registered
  app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
  app.enableShutdownHooks();                         // run onModuleDestroy on SIGTERM
  await app.listen(3000);                            // init() (if needed) + start HTTP
}
bootstrap();
```

`NestFactory.create` scans module metadata and instantiates providers. `app.init()` runs lifecycle hooks and **registers routes** with the HTTP adapter; `listen()` calls `init()` if it has not run and then opens the port. Global configuration such as `setGlobalPrefix` must therefore happen *before* `init()`/`listen()`; calling it afterwards changes a setting that has already been read.

### Separate building from listening

```ts
export async function createApp(config: AppConfig): Promise<INestApplication> {
  const app = await NestFactory.create(AppModule.forRoot(config), { logger: false });
  app.setGlobalPrefix(config.apiPrefix);
  await app.init();
  return app;
}

// main.ts
const config = loadConfig(process.env);
const app = await createApp(config);
await app.listen(config.port);
```

Tests call `createApp` with a test configuration and send requests to `app.getHttpServer()` without opening a port. Production and tests now share every line of configuration, so a test proves what production will do.

### Parse configuration once and fail fast

Environment variables are always `string | undefined`. Parse them at one boundary:

```ts
export function loadConfig(env: Record<string, string | undefined>): AppConfig {
  const problems: string[] = [];
  const port = Number(env.PORT ?? '3000');
  if (!Number.isInteger(port) || port < 1 || port > 65535) problems.push(`PORT must be an integer from 1 to 65535, got "${env.PORT}"`);
  ...
  if (problems.length) throw new Error(`Invalid configuration:\n- ${problems.join('\n- ')}`);
  return { port, ... };
}
```

Collecting all problems before throwing means one failed deploy reports every mistake, not just the first. Taking `env` as a parameter (rather than reading `process.env` inside) makes the function pure and testable.

### Inject configuration

A *dynamic module* — a static method returning module metadata — lets bootstrap code pass the parsed configuration into the container:

```ts
@Module({ controllers: [InfoController] })
export class AppModule {
  static forRoot(config: AppConfig): DynamicModule {
    return { module: AppModule, providers: [{ provide: APP_CONFIG, useValue: config }] };
  }
}
```

Services then declare `@Inject(APP_CONFIG) config: AppConfig`. `@nestjs/config` (lesson 14) packages this same pattern with `.env` file loading and schema validation.

### Never read configuration at import time

`const config = loadConfig(process.env)` at the top of a module file runs once, when the file is first imported — before tests can set up their environment, and with no way to pass a different configuration. Read configuration inside the bootstrap function.

## Worked example

**Task.** A `GET /info` route must report the environment name, and its path must respect a configurable prefix.

```ts
export const APP_CONFIG = Symbol('APP_CONFIG');
export interface AppConfig { port: number; env: 'development' | 'production' | 'test'; apiPrefix: string }

@Controller('info')
export class InfoController {
  constructor(@Inject(APP_CONFIG) private readonly config: AppConfig) {}
  @Get() info() { return { env: this.config.env, prefix: this.config.apiPrefix }; }
}
```

Test:

```ts
const app = await createApp(loadConfig({ API_PREFIX: 'v2' }));
await request(app.getHttpServer()).get('/v2/info').expect(200, { env: 'development', prefix: 'v2' });
await app.close();
```

**Reasoning.** The controller does not know where configuration comes from; it receives a validated object. The test exercises the real `loadConfig`, the real `createApp` and the real route registration, with no open port. A symbol token avoids collisions with string tokens from other libraries.

## Guided practice

1. Implement `loadConfig` first and run the tests: the parsing tests pass before the HTTP tests.
2. Implement `createApp`. Then move `setGlobalPrefix` after `app.init()` and run the tests again. Read which test fails and explain why, then move it back.
3. Add a deliberate typo to `NODE_ENV` in a test call and read the error message your `loadConfig` produces. Would an operator know what to fix?

## Common mistakes

- **Treating environment variables as numbers or booleans.** They are strings or `undefined`; `'false'` is truthy.
- **Reading `process.env` throughout the code.** Scattered reads cannot be validated in one place or replaced in tests.
- **Configuring the app after `init()`/`listen()`.** Routes, prefixes and global components are registered at init.
- **Reading configuration at import time.** It ignores test configuration and runs before the environment is ready.
- **Failing on the first problem only.** Report every invalid variable at once.

## Cross-language connection

The Go track builds the same structure by hand: `main` parses flags and environment variables into a config struct, constructs dependencies, and passes them into an `http.Server` — and a `run(args, env) error` function, separate from `main`, makes it testable (Go lesson 33). The idea is identical; Nest's difference is that the DI container distributes the configuration once it is registered.

## Trace before running

### In what order do these lines log during `node dist/main.js`?

```ts
@Injectable() class Db implements OnModuleInit { constructor() { console.log('db constructed'); } onModuleInit() { console.log('db init'); } }
@Module({ providers: [Db] }) class AppModule {}

async function bootstrap() {
  console.log('bootstrap start');
  const app = await NestFactory.create(AppModule, { logger: false });
  console.log('created');
  await app.listen(3000);
  console.log('listening');
}
```

**Answer.** `bootstrap start`, `db constructed`, `created`, `db init`, `listening`. `NestFactory.create` builds the container, so constructors run before `create` resolves. Lifecycle hooks such as `onModuleInit` run during `init()`, which `listen()` calls before opening the port.

### What does `GET /api/health` return, given `PORT=8080`?

```ts
const port = process.env.PORT ?? 3000;
const metricsPort = port + 1;
app.setGlobalPrefix('api');
```

**Answer.** TypeScript rejects `port + 1`: `port` has type `string | number`, and `+` cannot combine that with a number. If the code were forced through (for example with `any`), `metricsPort` would be the string `"80801"`. Parse once: `const port = Number(process.env.PORT ?? '3000')`, then validate it.

## Explain-back

- Explain what `NestFactory.create`, `app.init()` and `app.listen()` each do, and why global configuration must come before initialisation.
- Explain why `createApp` should be separate from `listen`, and what tests gain from it.
- Describe a good configuration-loading function: its inputs, outputs and failure behaviour.

## Review

- immediate: From memory, write a `loadConfig(env)` that parses a port with a default and reports invalid values.
- 1d: Write the startup sequence of a Nest application, marking where constructors and lifecycle hooks run.
- 7d: Explain to a Go developer how Nest's configuration injection compares with passing a config struct from `main`.
- 30d: Audit a service you know for `process.env` reads outside one configuration module, and plan how to centralise them.
