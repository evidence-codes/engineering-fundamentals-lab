---
id: nest-10
title: Guards and authentication boundaries
minutes: 70
prerequisites: [nest-09]
status: draft
---

## Objectives

- Write a guard that implements `CanActivate`, and explain where guards run in the request lifecycle and why that position matters for security.
- Choose between 401 Unauthorized and 403 Forbidden, and produce each from a guard.
- Register a guard globally with `APP_GUARD` so that routes are closed by default, and open selected routes with metadata read through `Reflector`.
- Make the authenticated caller (the **principal**) available to handlers without trusting anything the client sent besides its credential.
- Test a guard through HTTP, including with replaced providers.

## Recall before reading

- From lesson 9: in which order do middleware, guards, pipes and the handler run?
- From lesson 8: which status code does `ValidationPipe` send for an invalid body?
- From lesson 1: what does it mean for a provider to be "injected", and why does that make it replaceable in tests?

## Why this matters

An **authentication boundary** is the line in your code after which every request is known to come from an identified caller. Inside it, handlers can rely on `principal.userId`; outside it, nothing the request says can be trusted. In Nest, guards are where that line is drawn. Two properties make a boundary trustworthy: it is **closed by default** (a new route is protected even if its author forgot), and it is **early** (an anonymous request is rejected before it reaches validation, business logic or the database, so it cannot learn anything from error messages or cause work). Lessons 15 and 16 build JWT authentication and role-based authorization on top of the same mechanism; this lesson is about the boundary itself.

## Explanation

### What a guard is

```ts
@Injectable()
export class ApiKeyGuard implements CanActivate {
  constructor(private readonly keys: ApiKeyStore) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const key = request.headers['x-api-key'];
    if (typeof key !== 'string' || !(await this.keys.isValid(key))) {
      throw new UnauthorizedException();
    }
    return true;
  }
}
```

- `canActivate` returns `boolean`, `Promise<boolean>` or `Observable<boolean>`. `true` lets the request continue; `false` makes Nest throw `ForbiddenException` (403).
- `ExecutionContext` is not HTTP-specific, because guards also run for microservices and WebSocket gateways. `switchToHttp()` gives you the Express request and response. `getHandler()` and `getClass()` identify which method and controller are about to run.
- A guard is a provider: it gets its dependencies by injection, like a service.

### Where guards run

```
request → middleware → guards → interceptors (before) → pipes → handler → interceptors (after) → response
```

Middleware (lesson 9) does not know which handler will run, so it cannot read per-route metadata. Guards do, and they run before pipes, so an anonymous request to `/notes/abc` is refused with 401 before `ParseIntPipe` would have answered 400. An attacker cannot probe which parameters are valid, and no handler or database query runs for them.

### 401 or 403

| Status | Meaning | Guard produces it by |
|---|---|---|
| 401 Unauthorized | "I do not know who you are": the credential is missing, malformed, unknown or expired. The client should authenticate and retry. | `throw new UnauthorizedException()` |
| 403 Forbidden | "I know who you are, and you may not do this." Retrying with the same credential will not help. | `return false` or `throw new ForbiddenException()` |

A 401 response should carry a `WWW-Authenticate` header naming the scheme the server expects, such as `Bearer`.

### Closed by default: `APP_GUARD` and `@Public()`

```ts
@Module({
  providers: [ApiKeyStore, { provide: APP_GUARD, useClass: ApiKeyGuard }],
})
export class AppModule {}
```

A guard provided under the `APP_GUARD` token protects every route in the application, and Nest constructs it with injection. The alternative, `@UseGuards(ApiKeyGuard)` on each controller, protects only the controllers someone remembered. `app.useGlobalGuards(new ApiKeyGuard(...))` in `main.ts` also works, but the instance is created outside the injector, so you must pass its dependencies yourself and testing modules cannot override them.

To open specific routes, attach metadata and read it in the guard:

```ts
export const IS_PUBLIC = 'isPublic';
export const Public = () => SetMetadata(IS_PUBLIC, true);

// in the guard
const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, [context.getHandler(), context.getClass()]);
if (isPublic) return true;
```

`getAllAndOverride` checks the handler first, then the controller, so `@Public()` works on either. `reflector.get(IS_PUBLIC, context.getHandler())` sees only the handler. Lesson 13 covers custom decorators and metadata in depth.

### Handing the principal to handlers

After verifying a credential, the guard attaches what it learned to the request — `request.principal = { userId, name }` — and handlers read it (`@Req() req`). The principal comes from your session store, never from a header or body the client controls: a handler that trusts `x-user-id` has no authentication boundary at all.

## Worked example

**Task.** Protect an admin API with a static set of API keys loaded from configuration, keep `/admin/ping` public, and tell clients which scheme to use.

```ts
@Injectable()
export class AdminKeyGuard implements CanActivate {
  constructor(private readonly reflector: Reflector, private readonly keys: AdminKeys) {}

  canActivate(context: ExecutionContext): boolean {
    if (this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, [context.getHandler(), context.getClass()])) {
      return true;
    }
    const http = context.switchToHttp();
    const request = http.getRequest<Request>();
    const header = request.headers['x-admin-key'];
    const admin = typeof header === 'string' ? this.keys.ownerOf(header) : undefined;
    if (!admin) {
      http.getResponse<Response>().setHeader('WWW-Authenticate', 'ApiKey header="x-admin-key"');
      throw new UnauthorizedException('An admin key is required.');
    }
    (request as Request & { admin: string }).admin = admin;
    return true;
  }
}
```

**Reasoning.**

- The public check comes first, so public routes never depend on headers.
- `typeof header === 'string'` matters: Express gives `string | string[] | undefined` for headers.
- The guard throws for "unknown caller" (401) instead of returning `false` (403).
- The `AdminKeys` lookup is injected, so a test can provide fixed keys.

## Guided practice

1. In the challenge, decide how `Authorization` values such as `Bearer`, `Basic abc` and `Bearer a b` should be handled, and write the parsing before the lookup.
2. Register the guard with `APP_GUARD`. Why does the injected-providers test fail if you construct the guard yourself?
3. Predict the response to `GET /notes/abc` with and without a token, and explain the difference from the lifecycle.

## Common mistakes

- **Returning `false` for a missing credential.** That is 403; the client cannot tell that it should authenticate.
- **Guarding controller by controller.** A new controller ships unprotected. Register globally and open routes explicitly.
- **Reading metadata only from the handler.** `@Public()` on the controller is ignored.
- **Doing authentication in middleware.** It works for blanket rules, but middleware cannot see per-route metadata, and it runs for routes that do not exist.
- **Trusting identity headers from the client.** Only a verified credential establishes the principal.
- **`async canActivate(...): boolean`.** An async method returns a `Promise<boolean>`.

## Cross-language connection

Go has no framework-level guard. The same boundary is an `http.Handler` wrapper that checks the credential and either writes `401` or calls the next handler with the principal stored in the request's `context.Context` (Go lessons 26, 27 and 39 cover HTTP servers, `context` and middleware). Rust web frameworks such as axum (HTTP servers are Rust lesson 37) express it as an extractor or middleware layer whose type the handler requires, so a handler that takes an authenticated user cannot be called without one. Nest's guard sits between the two: the check is centralised like Go's wrapper, but the principal is attached to an untyped request object, so the type `AuthedRequest` is a promise your guard must keep.

## Trace before running

### What status does this request get?

```ts
@Controller('items')
export class ItemsController {
  @Get(':id')
  one(@Param('id', ParseIntPipe) id: number) { /* ... */ }
}
// AuthGuard registered with APP_GUARD; no @Public() anywhere.
```

`GET /items/abc` without an `Authorization` header.

**Answer.** 401. The guard runs before `ParseIntPipe`, so the request is rejected before its parameter is validated. With a valid token, the same request gets 400 from the pipe.

### What does the client receive?

```ts
canActivate(context: ExecutionContext): boolean {
  const request = context.switchToHttp().getRequest<Request>();
  return request.headers.authorization === 'Bearer letmein';
}
```

A request with no `Authorization` header.

**Answer.** 403 Forbidden, with Nest's default body `{"message":"Forbidden resource","error":"Forbidden","statusCode":403}`. Returning `false` always produces 403; to send 401 the guard must throw `UnauthorizedException`.

## Explain-back

- Explain why guards are a better place than handlers for authentication, using the lifecycle order.
- Explain when an API should answer 401 and when 403, and how a guard produces each.
- Explain what "closed by default" means and how `APP_GUARD` plus `@Public()` achieves it.

## Review

- immediate: Write a guard that requires `Authorization: Bearer <token>`, registers globally, and respects `@Public()` on handlers and controllers.
- 1d: Draw the request lifecycle from middleware to response and mark where a 401 and a 400 come from.
- 7d: Explain why a guard created with `new` in `main.ts` is harder to test than one registered with `APP_GUARD`.
- 30d: Audit an API you know: is every route closed by default, and where does the principal come from?
