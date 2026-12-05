---
title: Trusting the request body
kind: debug
---

A tasks API. Each task has an owner, a due date, a `done` flag and `internalNotes` for staff only. Clients may:

- `POST /tasks` (with an `x-user-id` header) with `{ "title", "dueDate" }`, where `dueDate` is an ISO 8601 string in the future. An invalid or past date is a `400`.
- `GET /tasks/:id`.
- `PATCH /tasks/:id` with `{ "title"?, "done"? }` — nothing else may change.

Every response is a `TaskResponseDto`: `id`, `title`, `ownerId`, `dueDate` as an ISO string, and `done`. Never `internalNotes`.

In production, three things go wrong: creating a task fails with `500`, updates can change fields they should not, and staff notes are sent to clients. The hidden tests also state the request DTO's contract at compile time, so the first thing you will see is that contract failing — follow it.

## Hints

- Concept: a request body is parsed JSON, so dates arrive as strings whatever the DTO says; responses must be mapped to a response DTO; updates must copy only allowed fields.
- Approach: make `CreateTaskDto` describe the JSON that really arrives, then follow the compiler to every place that assumed a `Date`. Next, decide what each controller method returns, and replace `Object.assign` with explicit copies.
- Mechanism: `dueDate: string` in the DTO; `const due = new Date(dto.dueDate); if (Number.isNaN(due.getTime())) throw new InvalidTaskError(...)`; return `toTaskResponse(task)` from each handler, with `dueDate: task.dueDate.toISOString()`; `if (dto.title !== undefined) task.title = dto.title;` and the same for `done`.

## On success

Your API now treats the body as untrusted data: it converts what JSON carries, accepts only the fields an operation allows, and sends only the fields clients may see.

## Solution notes

1. **`dueDate: Date` in a request DTO.** JSON has no dates, so the value was the string `"2030-…"`; `dto.dueDate.getTime()` threw a `TypeError` and Nest answered `500`. Typing it as `string` made the compiler point at every place that assumed a `Date`. The service parses it, and invalid or past dates throw `InvalidTaskError`, which the controller maps to `400`.
2. **Mass assignment.** `Object.assign(task, dto)` copied every property of the parsed body — `ownerId`, `id`, `internalNotes` — even though `UpdateTaskDto` declares only `title` and `done`. Copying the two allowed fields makes the rest of the body irrelevant.
3. **Entities as responses.** The handlers returned the stored `Task`, so `internalNotes` was serialised along with everything else. `toTaskResponse` lists the five public fields and converts `dueDate` to ISO text.
