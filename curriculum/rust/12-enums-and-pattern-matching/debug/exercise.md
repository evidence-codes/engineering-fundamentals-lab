---
title: Patterns that match too much, too little or the wrong thing
kind: debug
---

Three functions built on `match`:

- `fee(payment)` — cash 0; domestic card 30; international card 150; transfer 0 if it may take 3 or more days, otherwise 50; vouchers 0.
- `notice_text(notice)` — `"receipt for <name>"` or `"reminder #<n> for <name>"`.
- `grade(score)` — 0–49 `"fail"`, 50–79 `"pass"`, 80–100 `"merit"`, anything else `"invalid"`.

The code does not compile. When it does, read the warning: it points at one of the two remaining bugs.

## Hints

- Concept: a `match` must cover every variant, a pattern must have the same shape as the variant it matches, arms are tried top to bottom, and `a..b` excludes `b` while `a..=b` includes it.
- Approach: fix the two compile errors from their messages. Then read the "unreachable pattern" warning and ask which values reach which arm. For `grade`, test the boundaries 79 and 80 in your head.
- Mechanism: add `Payment::Voucher(_) => 0`; `Notice::Reminder(name, count)`; put `Card { international: true }` before the general card arm (or match `international: false` explicitly); `50..=79` and `80..=100`.

## On success

Every value now reaches exactly the arm it belongs to, and the compiler has nothing left to warn about.

## Solution notes

1. **`fee` did not handle `Payment::Voucher`**: E0004, *non-exhaustive patterns: `Payment::Voucher(_)` not covered*. A `match` must cover every variant. When a variant is added to an enum, the compiler lists every `match` that needs updating, which is a major reason to avoid catch-all `_` arms on your own enums.
2. **`Notice::Reminder(name, count, _)`** had three fields for a two-field variant: E0023, *this pattern has 3 fields, but the corresponding tuple variant has 2 fields*.
3. **`Payment::Card { .. } => 30`** came before `Payment::Card { international: true } => 150`. Arms are tried in order, so every card matched the first one, and the compiler warned *unreachable pattern* on the second. A warning, not an error, so the code ran and charged international cards 30. Putting the specific arm first, or matching `international: false` explicitly, fixes it.
4. **`50..79`** is an exclusive range, so 79 fell through to `79..=100` and was graded "merit". Inclusive ranges `50..=79` and `80..=100` state the boundaries exactly as the specification does.
