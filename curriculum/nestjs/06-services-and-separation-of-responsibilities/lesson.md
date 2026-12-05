---
id: nest-06
title: Services and separation of responsibilities
minutes: 65
prerequisites: [nest-05]
status: draft
---

## Objectives

- Decide which code belongs in a controller (HTTP translation) and which belongs in a service (business rules and state).
- Compose services through constructor injection instead of creating them with `new`.
- Signal business failures with domain errors from services, and map them to HTTP status codes at the controller boundary.
- Test a service directly, without HTTP, by resolving it from a testing module.
- Avoid leaking a service's internal state through returned references.

## Recall before reading

- From lesson 1: what does Nest do when a constructor parameter's type is a registered provider? How many instances of a default provider exist?
- From lesson 5: which decorators extract input from a request, and where should conversion such as `ParseIntPipe` happen?
- From the TypeScript track: what happens when two variables refer to the same array and one of them calls `.sort()`?

## Why this matters

A controller is the first place code gets written, so it is where rules accumulate: a trim here, a stock check there, an array kept "just for now". Each one ties a business rule to HTTP. The next caller — an import job, a queue consumer, another service — goes straight to the service and skips the rule. Separating responsibilities is not tidiness for its own sake. It decides whether a rule holds for every caller, whether you can test it without starting a server, and whether two parts of the application see the same state.

## Explanation

### Two jobs, two classes

| Controller | Service |
|---|---|
| Reads paths, queries, bodies and headers | Receives plain values |
| Converts and validates the request's *shape* (`ParseIntPipe`, lesson 8's DTO validation) | Enforces business rules (*quantity at least 1*, *enough stock*) |
| Chooses status codes and response shapes | Returns domain values or throws domain errors |
| Holds no state | Owns state, or talks to whatever does |

A useful test: *would this rule still apply if the request came from a CLI command or a queue message instead of HTTP?* If yes, it belongs in a service.

### Services compose through injection

```ts
@Injectable()
export class OrdersService {
  constructor(
    private readonly catalog: CatalogService,
    private readonly inventory: InventoryService,
  ) {}
}
```

Nest creates one instance of each default-scoped provider per application and passes the same instance to everyone who asks for it. Writing `private readonly inventory = new InventoryService()` instead creates a private second instance: its state is separate from everyone else's, and tests that replace the provider with `overrideProvider` cannot reach it. Construction belongs to the container.

### Domain errors at the core, HTTP at the edge

A service that throws `NotFoundException` works, and you will see it in many codebases (lesson 5's `BooksService` did). It ties the service to HTTP, though: a queue consumer calling it receives an exception that talks about status codes. An alternative that keeps the rule portable is a small domain error:

```ts
export class OutOfStockError extends Error {}

// in the service
if (this.inventory.available(sku) < quantity) {
  throw new OutOfStockError(`only ${available} ${sku} left`);
}

// in the controller
try {
  return this.orders.place(body.sku, body.quantity);
} catch (error) {
  if (error instanceof OutOfStockError) throw new ConflictException(error.message);
  throw error;   // never swallow errors you did not expect
}
```

The controller now owns the HTTP decision (`409 Conflict`), and the service can be reused anywhere. Exception filters (later in the track) can centralise this mapping; for now, an explicit `try`/`catch` makes it visible. Re-throwing unknown errors matters: catching everything and returning `400` would hide real bugs.

### Do not hand out your internals

```ts
list(): Note[] {
  return this.notes;          // the caller now holds the service's own array
}
```

If a controller sorts that array with `.sort()`, it reorders the service's storage, because `.sort()` sorts in place. Return a copy (`[...this.notes]`) or, better, do the sorting in the service, which knows what orderings make sense.

### Testing a service without HTTP

```ts
const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
const orders = moduleRef.get(OrdersService);
assert.throws(() => orders.place('pen', 0), InvalidQuantityError);
```

No server, no request objects: the business rules are tested as plain method calls. HTTP tests then only need to check translation — routes, status codes, response shapes.

## Worked example

**Task.** A `POST /transfers` endpoint moves credit between two accounts.

```ts
export class InsufficientCreditError extends Error {}

@Injectable()
export class TransfersService {
  constructor(private readonly accounts: AccountsService) {}

  transfer(from: string, to: string, amount: number): { from: number; to: number } {
    if (!Number.isInteger(amount) || amount <= 0) throw new RangeError('amount must be a positive integer');
    const balance = this.accounts.balance(from);
    if (balance < amount) throw new InsufficientCreditError(`${from} has ${balance}`);
    this.accounts.adjust(from, -amount);
    this.accounts.adjust(to, amount);
    return { from: this.accounts.balance(from), to: this.accounts.balance(to) };
  }
}

@Controller('transfers')
export class TransfersController {
  constructor(private readonly transfers: TransfersService) {}

  @Post()
  create(@Body() body: { from: string; to: string; amount: number }) {
    try {
      return this.transfers.transfer(body.from, body.to, body.amount);
    } catch (error) {
      if (error instanceof RangeError) throw new BadRequestException(error.message);
      if (error instanceof InsufficientCreditError) throw new ConflictException(error.message);
      throw error;
    }
  }
}
```

**Reasoning.**

- The rule "you cannot overdraw" lives in the service, so a scheduled job calling `transfer` gets the same protection.
- The service checks before it changes anything, so a failed transfer leaves both balances untouched.
- `AccountsService` is injected, so tests can replace it with a fake and check exactly which adjustments were made.
- The controller's whole job is the `try`/`catch` mapping and the route; it has no state and no arithmetic.

## Guided practice

1. In the challenge, write `OrdersService.place` and test it in your head as a plain method call. Which check must happen before `reserve` so that a failed order changes nothing?
2. Map each domain error to a status code in the controller. Which status fits "the product exists, but there is not enough of it"? Why not `400`?
3. Run the tests and read the one that replaces `OrdersService` with a fake. What would fail if your controller checked stock itself?

## Common mistakes

- **Business rules in controllers.** Callers that bypass HTTP also bypass the rule.
- **`new SomeService()` inside another class.** A second, private instance with its own state; tests cannot replace it.
- **Catching every error in the controller.** Map the errors you expect and re-throw the rest.
- **Returning internal arrays or objects.** Callers can mutate your state; return copies or keep the operation in the service.
- **Checking after changing.** Validate everything before the first state change, so a failure leaves nothing half-done.

## Cross-language connection

TypeScript lesson 27 models errors as distinct classes and narrows them with `instanceof` in `catch` — exactly the mechanism the controller uses here; Nest adds a framework that turns `HttpException`s into responses. In Go (lessons 22 and 26), the same separation is written by hand: an HTTP handler function decodes the request and calls a plain struct's methods, and domain failures are usually sentinel error values checked with `errors.Is`, not exception classes. There is no container, so "do not construct your own dependency" becomes "accept dependencies as constructor parameters or struct fields". The principle transfers; the mechanism does not.

## Trace before running

### What does `GET /notes/latest` return after these requests?

```ts
@Injectable()
export class NotesService {
  private notes: string[] = [];
  add(title: string) { this.notes.push(title); }
  list() { return this.notes; }
  latest() { return this.notes[this.notes.length - 1]; }
}

@Controller('notes')
export class NotesController {
  constructor(private readonly service: NotesService) {}
  @Post() add(@Body('title') title: string) { this.service.add(title); }
  @Get() list() { return this.service.list().sort(); }
  @Get('latest') latest() { return { title: this.service.latest() }; }
}
// POST /notes {"title":"zebra"}, POST /notes {"title":"apple"}, GET /notes, GET /notes/latest
```

**Answer.** `{ "title": "zebra" }`, not `"apple"`. `list()` returns the service's own array, and `.sort()` sorts it in place, so after `GET /notes` the stored order is `["apple", "zebra"]` and the "latest" note is now `"zebra"`.

### How many `CounterService` instances exist, and what does `GET /count` return after two `POST /count` requests?

```ts
@Injectable()
export class CounterService { value = 0; }

@Controller('count')
export class CountController {
  private readonly counter = new CounterService();
  constructor(private readonly shared: CounterService) {}
  @Post() increment() { this.shared.value += 1; }
  @Get() read() { return { value: this.counter.value }; }
}
```

**Answer.** Two instances: the one Nest injects as `shared`, and the private one created with `new`. The `POST`s increment `shared`; `GET` reads the private one, so it returns `{ "value": 0 }`.

## Explain-back

- Explain the question you would ask to decide whether a rule belongs in a controller or a service, with one example of each.
- Explain why a service throwing a domain error, mapped by the controller, can be reused more easily than a service throwing `ConflictException`.
- Explain what goes wrong when a class creates its own dependency with `new` instead of receiving it through the constructor.

## Review

- immediate: Take a 20-line controller handler that contains a business rule and move the rule into a service, keeping the HTTP behaviour identical.
- 1d: List the status codes you would use for invalid input, a missing resource and a conflicting state, with one example each.
- 7d: Write a test that calls a service directly from a testing module and asserts a domain error.
- 30d: Review a real controller for state, business rules and errors that are caught but not re-thrown.
