---
title: Ages, initials and the most common word
kind: challenge
---

Implement three functions in package `lab`. Add the imports you need (`errors`, `fmt`, `strconv`, `strings`) as you use them.

**`ParseAge(s string) (int, error)`** reads an age typed by a user:

- surrounding whitespace is ignored: `ParseAge(" 42 ")` is `42, nil`;
- anything that is not a whole number returns `0` and an error whose message contains the **original** input in quotes, e.g. `age "4x" is not a whole number` (use `%q`);
- a number below `0` or above `150` returns `0` and an error;
- on success the error is `nil`.

**`Initials(name string) string`** returns the upper-cased first letter of each word: `"ada lovelace"` → `"AL"`, `"  grace  brewster murray hopper "` → `"GBMH"`, and a blank name → `""`. Names are plain ASCII letters.

**`MostCommonWord(text string) (string, bool)`** returns the lower-cased word that appears most often, and `true`:

- words are separated by any whitespace, and case is ignored: `"Go go GO stop"` → `"go", true`;
- when several words share the highest count, return the one that **appears first** in the text: `"b a a b"` → `"b", true`;
- text with no words returns `"", false`.

## Hints

- Concept: the lesson's worked example already counts words; `MostCommonWord` needs one more thing — a rule for ties that does not depend on the map, because looping over a map visits keys in random order.
- Approach: for ties, loop over the words again **in text order** (a slice keeps its order) and keep a word only if its count is strictly greater than the best so far. For `ParseAge`, trim first, convert second, check the range third.
- Mechanism: `strconv.Atoi(strings.TrimSpace(s))`, `fmt.Errorf("age %q is not a whole number", s)`, `word[:1]` for a first letter, `strings.ToUpper`, and the comma-ok form is not needed — a missing map key reads as `0`.

## On success

You used every part of the phrasebook together: multiple results with `error`, `if err != nil`, slices that keep order, maps that do not, and string functions from `strings` and `strconv`.

## Solution notes

`ParseAge` trims before converting, because `strconv.Atoi(" 42")` fails — unlike JavaScript's `parseInt`, it accepts only an optional sign and digits, which is exactly what you want for user input (`"12abc"` is an error, not `12`). The error quotes the *original* string with `%q`, so a blank or whitespace-only input shows up visibly as `""` or `"  "` in a log. Each failure returns `0`, the zero value, alongside the error.

`Initials` uses `strings.Fields`, which already ignores repeated and surrounding spaces and never yields empty words, so `word[:1]` is always safe. Building the result with `+=` on a string is fine for a handful of words; for long inputs a `strings.Builder` avoids copying.

`MostCommonWord` counts in a map, then chooses the winner by walking the **slice** of words, not the map. Ranging over a map in Go is deliberately randomised, so a solution that picks the winner while ranging over the map would pass or fail at random on ties — the tie test runs many times to expose that. Comparing with `>` rather than `>=` keeps the earliest word on a tie. The boolean result follows the same "comma ok" style as map lookups: the caller can tell "no words" apart from a real word without inspecting the string.

**Alternatives.** The count and the selection could be done in a single pass by updating the best word as each count increases, which also keeps the earliest word on ties if you compare with `>`. Two passes are easier to read and still linear.
