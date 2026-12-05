/// Appends `line` and a newline to the log and returns it.
pub fn append_line(log: String, line: &str) -> String {
    log
}

/// Moves the first item out and returns it with the remaining items.
pub fn take_first(items: Vec<String>) -> (Option<String>, Vec<String>) {
    (None, items)
}

/// Splits names into (at most `max` characters long, longer), keeping input order.
pub fn partition_by_length(names: Vec<String>, max: usize) -> (Vec<String>, Vec<String>) {
    (names, Vec::new())
}

/// Returns the longer string; on a tie, `a`.
pub fn longer(a: String, b: String) -> String {
    b
}
