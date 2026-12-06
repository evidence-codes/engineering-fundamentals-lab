---
title: A cart with a lifetime of its own
kind: challenge
---

The types are defined in the starter; implement their methods:

- `Cents::format(self)` — `"12.05"` for `Cents(1205)`.
- `LineItem::new(sku, unit, quantity)` and `LineItem::total(&self)` — unit price × quantity, without overflowing for any `u32` quantity.
- `Cart::new()`, `add(&mut self, item)`, `remove(&mut self, sku, quantity) -> u32`, `quantity_of(&self, sku)` and `total(&self)`:
  - adding a SKU that is already in the cart adds to its quantity and keeps the existing price;
  - items with quantity 0 are ignored;
  - `remove` removes at most what is there, returns how many it removed, and drops a line whose quantity reaches 0.
- `Cart::checkout(self) -> Receipt` — one line per item in the order added, formatted `"2 x pen @ 1.50 = 3.00"`, plus the total. It takes `self`, so the cart cannot be used afterwards.

## Hints

- Concept: a method's receiver says what it does with the value — `&self` reads, `&mut self` changes, `self` consumes. A newtype such as `Cents(u64)` gives a plain number its own type and methods.
- Approach: write `LineItem::total` and `Cart::total` first, then `add` (find a line with the same SKU, or push), then `remove` (find its index, subtract, maybe remove the line). In `checkout`, compute the total before moving `self.items` out.
- Mechanism: `Self { sku: sku.to_string(), unit, quantity }`; `Cents(self.unit.0 * u64::from(self.quantity))`; `self.items.iter_mut().find(|line| line.sku == item.sku)`; `self.items.iter().position(...)` and `self.items.remove(index)`; `self.items.into_iter().map(...).collect()`.

## On success

Each method's receiver states its effect, and the cart's last act is to turn itself into a receipt.

## Solution notes

`Cents` derives `Copy`, so `format(self)` takes it by value at no cost and the caller keeps its copy. `LineItem::total` converts the quantity with `u64::from` before multiplying, because a `u32` product overflows for large quantities. `Cart::new` reuses the derived `Default` (an empty `Vec`).

`add` uses `iter_mut().find(...)` to get a mutable reference to a matching line, so it can add to that line's quantity in place; otherwise it pushes the new item, taking ownership of it. `remove` finds the line's index with `position`, limits the amount with `min`, and calls `Vec::remove` once the quantity reaches 0, so a later add starts a fresh line at the new price.

`checkout(self)` takes the cart by value. It computes the total while `self` is still whole, then moves the items out with `into_iter()`, and the cart no longer exists after the call: `cart.add(...)` after `cart.checkout()` would be error E0382, *borrow of moved value*. The receiver models the fact that a checked-out cart is finished.
