#[derive(Debug, Clone, PartialEq)]
pub enum OrderState {
    Cart,
    Placed { items: u32 },
    Shipped { tracking: String },
    Delivered,
    Cancelled { reason: String },
}

#[derive(Debug, Clone, PartialEq)]
pub enum Event {
    Place(u32),
    Ship(String),
    Deliver,
    Cancel(String),
}

impl OrderState {
    /// Applies an event. Allowed transitions:
    /// Cart --Place(n), n > 0--> Placed; Placed --Ship(t), t not blank--> Shipped (t trimmed);
    /// Shipped --Deliver--> Delivered; Cart or Placed --Cancel(r)--> Cancelled.
    /// Any other event leaves the state unchanged.
    pub fn apply(self, event: Event) -> OrderState {
        todo!()
    }

    /// Delivered and Cancelled are final.
    pub fn is_final(&self) -> bool {
        todo!()
    }

    /// "cart", "placed (1 item)", "placed (3 items)", "shipped [TRK1]", "delivered", "cancelled: <reason>".
    pub fn describe(&self) -> String {
        todo!()
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum StatusClass {
    Informational,
    Success,
    Redirect,
    ClientError,
    ServerError,
    Invalid,
}

/// The class of an HTTP status code: 1xx, 2xx, 3xx, 4xx, 5xx, or Invalid outside 100..=599.
pub fn classify(code: u16) -> StatusClass {
    todo!()
}
