/// An amount of money in cents. A newtype: it cannot be mixed up with a quantity or a plain number.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord)]
pub struct Cents(pub u64);

impl Cents {
    /// "12.05" for Cents(1205).
    pub fn format(self) -> String {
        todo!()
    }
}

#[derive(Debug, Clone, PartialEq)]
pub struct LineItem {
    pub sku: String,
    pub unit: Cents,
    pub quantity: u32,
}

impl LineItem {
    pub fn new(sku: &str, unit: Cents, quantity: u32) -> Self {
        todo!()
    }

    /// Unit price times quantity.
    pub fn total(&self) -> Cents {
        todo!()
    }
}

#[derive(Debug, PartialEq)]
pub struct Receipt {
    pub lines: Vec<String>,
    pub total: Cents,
}

#[derive(Debug, Default)]
pub struct Cart {
    items: Vec<LineItem>,
}

impl Cart {
    pub fn new() -> Self {
        todo!()
    }

    /// Adds an item. A SKU already in the cart gets the extra quantity at its existing price.
    /// Items with quantity 0 are ignored.
    pub fn add(&mut self, item: LineItem) {
        todo!()
    }

    /// Removes up to `quantity` of `sku` and returns how many were removed.
    /// A line whose quantity reaches 0 disappears.
    pub fn remove(&mut self, sku: &str, quantity: u32) -> u32 {
        todo!()
    }

    pub fn quantity_of(&self, sku: &str) -> u32 {
        todo!()
    }

    pub fn total(&self) -> Cents {
        todo!()
    }

    /// Ends the cart's life: one line per item, "2 x pen @ 1.50 = 3.00", in the order added.
    pub fn checkout(self) -> Receipt {
        todo!()
    }
}
