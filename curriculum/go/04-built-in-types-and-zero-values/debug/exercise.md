---
title: Zero values that bite
kind: debug
---

Three helpers from an order system:

- `Total(prices, quantities)` — the sum of `quantity × price` for every product in `quantities`. A product with no price counts as 0.
- `Index(words)` — maps each word to the positions where it appears: `["a", "b", "a"]` → `a: [0 2], b: [1]`.
- `Initial(name)` — the first **character** of the name in upper case, as a string; `""` for an empty name.

The file does not compile. After you fix the compile error, one function panics and another returns wrong results for non-English names. For each defect, write down which built-in type rule it breaks.

## Hints

- Concept: Go converts between numeric types only when you say so, a nil map can be read but not written, and string indexes count bytes.
- Approach: fix the compile error by deciding which type the total *should* be, then read the panic message and its line, then compare `Initial("Émile")` with what you expect.
- Mechanism: `int64(q) * prices[name]`; `index := make(map[string][]int)`; `r, _ := utf8.DecodeRuneInString(name)` or `[]rune(name)[0]` gives the first character, and `strings.ToUpper(string(r))` upper-cases it.

## On success

You fixed a conversion error, a nil-map panic and a byte-versus-rune bug — the three built-in type rules that surprise Go newcomers most.

## Solution notes

1. **Mismatched types.** `q * prices[name]` multiplies an `int` by an `int64`. Converting the quantity (`int64(q)`) and declaring `total` as `int64` matches the return type. Reading `prices[name]` for a product without a price returns `0` — the zero value implements "missing prices count as 0" for free.
2. **Nil map write.** `var index map[string][]int` is `nil`; the first `index[w] = ...` panics. `make(map[string][]int)` fixes it. Note that `append(index[w], i)` on a missing key is fine: it appends to a nil slice.
3. **Bytes, not runes.** `name[0:1]` takes the first *byte*, half of the two-byte `É`, and panics on an empty string. Decoding the first rune handles every character and the empty case.
