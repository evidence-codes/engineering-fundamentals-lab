---
title: A controller doing a service's job
kind: debug
---

A notes API: `POST /notes` creates a note, `GET /notes` lists them (`?sort=title` for alphabetical order), `GET /notes/latest` returns the most recently created note, and `POST /notes/import` creates notes from text, one `title|body` per line, through `ImportService`.

Over HTTP, creating and listing notes looks fine. But:

- notes created by the import never show up in `GET /notes`;
- the import accepts notes with blank titles, which `POST /notes` rejects;
- after anyone requests `GET /notes?sort=title`, `GET /notes/latest` can return the wrong note.

All three come from responsibilities in the wrong class. The code compiles; fix the design.

## Hints

- Concept: a provider should be created once by Nest and shared through injection; rules that must hold for every caller live in the service; a service must not hand out the array it stores.
- Approach: for each symptom, find which object holds the state or rule involved, and whether every path goes through that object. Move code toward the service until each rule exists in one place.
- Mechanism: inject `NotesService` in the controller's constructor instead of calling `new`; move the trim and blank-title check into `NotesService.create` and throw `InvalidNoteError`, mapped to `BadRequestException` in the controller; give `list` a `sort` parameter that sorts a copy (`[...this.notes].sort(...)`).

## On success

Every rule now lives in exactly one place that every caller passes through, and the service's state can only change through its own methods.

## Solution notes

1. **Two `NotesService` instances.** The controller called `new NotesService()`, while `ImportService` received Nest's shared instance. Imports went into one array and listings read the other. Injecting `NotesService` through the controller's constructor gives everyone the same instance — and makes `overrideProvider` in tests reach the controller.
2. **A business rule in the controller.** Trimming and rejecting blank titles happened in the `POST /notes` handler, so `ImportService`, which calls the service directly, skipped it. In `NotesService.create` the rule applies to every caller. The service throws a domain error (`InvalidNoteError`), which the import counts as rejected and the controller maps to `400`.
3. **Leaking internal state.** `list()` returned the service's own array, and the controller sorted it with `.sort()`, which sorts in place — reordering the stored notes, so `latest()` returned whichever note sorted last. Sorting a copy inside the service keeps the storage in creation order.
