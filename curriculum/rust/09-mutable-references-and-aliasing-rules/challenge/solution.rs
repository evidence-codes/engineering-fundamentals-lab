/// Trims and lower-cases every word in place, then removes empty ones.
pub fn normalise_in_place(words: &mut Vec<String>) {
    for word in words.iter_mut() {
        *word = word.trim().to_lowercase();
    }
    words.retain(|word| !word.is_empty());
}

/// Adds `bonus` to every score without exceeding `cap`.
pub fn add_bonus(scores: &mut [u32], bonus: u32, cap: u32) {
    for score in scores.iter_mut() {
        *score = score.saturating_add(bonus).min(cap);
    }
}

/// Returns the log's contents and leaves the caller's log empty.
pub fn take_log(log: &mut String) -> String {
    std::mem::take(log)
}

/// Moves every string starting with `prefix` from `from` to the end of `to`.
pub fn move_matching(from: &mut Vec<String>, to: &mut Vec<String>, prefix: &str) {
    for item in std::mem::take(from) {
        if item.starts_with(prefix) {
            to.push(item);
        } else {
            from.push(item);
        }
    }
}
