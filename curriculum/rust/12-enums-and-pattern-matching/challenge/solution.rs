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
        match (self, event) {
            (OrderState::Cart, Event::Place(items)) if items > 0 => OrderState::Placed { items },
            (OrderState::Placed { .. }, Event::Ship(tracking)) if !tracking.trim().is_empty() => {
                OrderState::Shipped { tracking: tracking.trim().to_string() }
            }
            (OrderState::Shipped { .. }, Event::Deliver) => OrderState::Delivered,
            (OrderState::Cart | OrderState::Placed { .. }, Event::Cancel(reason)) => OrderState::Cancelled { reason },
            (state, _) => state,
        }
    }

    /// Delivered and Cancelled are final.
    pub fn is_final(&self) -> bool {
        matches!(self, OrderState::Delivered | OrderState::Cancelled { .. })
    }

    /// "cart", "placed (1 item)", "placed (3 items)", "shipped [TRK1]", "delivered", "cancelled: <reason>".
    pub fn describe(&self) -> String {
        match self {
            OrderState::Cart => "cart".to_string(),
            OrderState::Placed { items: 1 } => "placed (1 item)".to_string(),
            OrderState::Placed { items } => format!("placed ({items} items)"),
            OrderState::Shipped { tracking } => format!("shipped [{tracking}]"),
            OrderState::Delivered => "delivered".to_string(),
            OrderState::Cancelled { reason } => format!("cancelled: {reason}"),
        }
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
    match code {
        100..=199 => StatusClass::Informational,
        200..=299 => StatusClass::Success,
        300..=399 => StatusClass::Redirect,
        400..=499 => StatusClass::ClientError,
        500..=599 => StatusClass::ServerError,
        _ => StatusClass::Invalid,
    }
}
