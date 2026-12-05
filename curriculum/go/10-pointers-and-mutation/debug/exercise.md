---
title: Pointers to the wrong thing
kind: debug
---

Four helpers that change data through pointers:

- `Double(n)` — doubles the integer `n` points to.
- `Discount(prices, item, pct)` — lowers an existing item's price by `pct` percent (rounding down).
- `Pointers(values)` — a pointer to each element of `values`, so that callers can change the elements.
- `Bump(counts, key)` — adds one to the counter for `key`, creating it at 1 if it does not exist.

Two do not compile. Of the others, one silently changes nothing and one panics.

## Hints

- Concept: `*p` is the value, `p` is the address; map elements have no stable address; `&v` of a `range` value is the address of a copy; a missing map entry of pointer type is `nil`.
- Approach: fix the compile errors from the messages. For `Pointers`, ask what `v` is. For `Bump`, read the panic message and ask what `counts[key]` returns for a key that is not there.
- Mechanism: `*n *= 2`; `prices[item] -= prices[item] * pct / 100`; `&values[i]` in a `for i := range values` loop; `p, ok := counts[key]; if !ok { p = new(int); counts[key] = p }; *p++`.

## On success

You fixed four pointer bugs: arithmetic on an address, an address Go forbids, an address of a copy, and an address that was never there.

## Solution notes

1. **`Double`** wrote `n *= 2`, arithmetic on the pointer itself: *invalid operation: n *= 2 (mismatched types *int and untyped int)*. The value is `*n`.
2. **`Discount`** took `&prices[item]`: *cannot take address of prices[item] (map index expression of type int)*. A map can move its entries as it grows, so Go never hands out their addresses. Reading, computing and assigning back with `prices[item] -= …` changes the entry.
3. **`Pointers`** appended `&v`, the address of each iteration's copy. Since Go 1.22 each copy is distinct, so the pointers are not even shared — but none of them points into `values`, so callers changed copies. `&values[i]` is the element's address.
4. **`Bump`** dereferenced `counts[key]` for a missing key, which is `nil` (the zero value of `*int`): *invalid memory address or nil pointer dereference*. Creating the counter first — `new(int)` — and storing it handles new keys.
