---
title: An order that can only be in one state
kind: challenge
---

An order's life is modelled as an enum: each variant carries only the data that exists in that state. Implement:

- `OrderState::apply(self, event)` — the transition function. Allowed transitions:
  - `Cart` + `Place(n)` with `n > 0` → `Placed { items: n }`
  - `Placed` + `Ship(t)` with `t` not blank → `Shipped { tracking: t trimmed }`
  - `Shipped` + `Deliver` → `Delivered`
  - `Cart` or `Placed` + `Cancel(reason)` → `Cancelled { reason }`
  - anything else → the state unchanged.
- `is_final(&self)` — true for `Delivered` and `Cancelled`.
- `describe(&self)` — `"cart"`, `"placed (1 item)"`, `"placed (3 items)"`, `"shipped [TRK1]"`, `"delivered"`, `"cancelled: <reason>"`.
- `classify(code)` — the `StatusClass` of an HTTP status code, `Invalid` outside `100..=599`.

## Hints

- Concept: `match` must cover every possible value, and patterns can look inside variants, combine alternatives with `|`, match ranges, and add conditions with `if` guards. Arms are tried top to bottom.
- Approach: in `apply`, match on the pair `(self, event)` and write one arm per allowed transition, then a final arm that returns the state unchanged. In `describe`, put the `items: 1` arm before the general `Placed` arm.
- Mechanism: `match (self, event) { (OrderState::Cart, Event::Place(items)) if items > 0 => OrderState::Placed { items }, …, (state, _) => state }`; `OrderState::Cart | OrderState::Placed { .. }`; `matches!(self, OrderState::Delivered | OrderState::Cancelled { .. })`; `100..=199 => StatusClass::Informational`.

## On success

Illegal states cannot be represented, and illegal transitions change nothing.

## Solution notes

Matching on the tuple `(self, event)` lists the allowed transitions as a table, one arm each, and a single catch-all arm `(state, _) => state` gives back the unchanged state for everything else. Because `apply` takes `self` by value, the arms can move data out of the state and event (the tracking number, the reason) without cloning. Guards (`if items > 0`, `if !tracking.trim().is_empty()`) express conditions that patterns cannot. When a guard fails, matching continues with the next arm, which here is the catch-all.

The or-pattern `OrderState::Cart | OrderState::Placed { .. }` shares one arm between two variants; `{ .. }` ignores a variant's fields. `matches!` is shorthand for a `match` that returns `true` for the listed patterns and `false` otherwise. In `describe`, `Placed { items: 1 }` must come before `Placed { items }`, because arms are tried in order. The other way round, the compiler would warn that the specific arm is unreachable. `classify` uses inclusive range patterns, and the compiler checks that the `_` arm covers every remaining `u16`.

An `Event::Ship` cannot be applied to a `Cart`, and there is no way to construct a `Shipped` order without a tracking number. That is the point of putting data inside variants instead of using optional fields on one struct.
