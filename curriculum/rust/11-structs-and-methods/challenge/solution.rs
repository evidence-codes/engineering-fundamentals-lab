/// An amount of money in cents. A newtype: it cannot be mixed up with a quantity or a plain number.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord)]
pub struct Cents(pub u64);

impl Cents {
    /// "12.05" for Cents(1205).
    pub fn format(self) -> String {
        format!("{}.{:02}", self.0 / 100, self.0 % 100)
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
        Self { sku: sku.to_string(), unit, quantity }
    }

    /// Unit price times quantity.
    pub fn total(&self) -> Cents {
        Cents(self.unit.0 * u64::from(self.quantity))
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
        Self::default()
    }

    /// Adds an item. A SKU already in the cart gets the extra quantity at its existing price.
    /// Items with quantity 0 are ignored.
    pub fn add(&mut self, item: LineItem) {
        if item.quantity == 0 {
            return;
        }
        match self.items.iter_mut().find(|line| line.sku == item.sku) {
            Some(line) => line.quantity += item.quantity,
            None => self.items.push(item),
        }
    }

    /// Removes up to `quantity` of `sku` and returns how many were removed.
    /// A line whose quantity reaches 0 disappears.
    pub fn remove(&mut self, sku: &str, quantity: u32) -> u32 {
        let Some(index) = self.items.iter().position(|line| line.sku == sku) else {
            return 0;
        };
        let removed = quantity.min(self.items[index].quantity);
        self.items[index].quantity -= removed;
        if self.items[index].quantity == 0 {
            self.items.remove(index);
        }
        removed
    }

    pub fn quantity_of(&self, sku: &str) -> u32 {
        self.items.iter().find(|line| line.sku == sku).map_or(0, |line| line.quantity)
    }

    pub fn total(&self) -> Cents {
        Cents(self.items.iter().map(|line| line.total().0).sum())
    }

    /// Ends the cart's life: one line per item, "2 x pen @ 1.50 = 3.00", in the order added.
    pub fn checkout(self) -> Receipt {
        let total = self.total();
        let lines = self
            .items
            .into_iter()
            .map(|line| format!("{} x {} @ {} = {}", line.quantity, line.sku, line.unit.format(), line.total().format()))
            .collect();
        Receipt { lines, total }
    }
}
