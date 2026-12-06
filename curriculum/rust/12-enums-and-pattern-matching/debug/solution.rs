#[derive(Debug, Clone, Copy, PartialEq)]
pub enum Payment {
    Cash,
    Card { international: bool },
    Transfer { days: u8 },
    Voucher(u32),
}

#[derive(Debug, Clone, PartialEq)]
pub enum Notice {
    Receipt(String),
    Reminder(String, u8),
}

/// Processing fee in cents: cash 0; domestic card 30; international card 150;
/// transfer 0 if it may take 3 or more days, otherwise 50 (express); vouchers 0.
pub fn fee(payment: Payment) -> u32 {
    match payment {
        Payment::Cash => 0,
        Payment::Card { international: true } => 150,
        Payment::Card { international: false } => 30,
        Payment::Transfer { days } if days >= 3 => 0,
        Payment::Transfer { .. } => 50,
        Payment::Voucher(_) => 0,
    }
}

/// "receipt for <name>" or "reminder #<n> for <name>".
pub fn notice_text(notice: &Notice) -> String {
    match notice {
        Notice::Receipt(name) => format!("receipt for {name}"),
        Notice::Reminder(name, count) => format!("reminder #{count} for {name}"),
    }
}

/// A grade for a score out of 100: 0–49 "fail", 50–79 "pass", 80–100 "merit", anything else "invalid".
pub fn grade(score: u32) -> &'static str {
    match score {
        0..=49 => "fail",
        50..=79 => "pass",
        80..=100 => "merit",
        _ => "invalid",
    }
}
