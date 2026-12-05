/// Appends `line` and a newline to the log and returns it.
pub fn append_line(mut log: String, line: &str) -> String {
    log.push_str(line);
    log.push('\n');
    log
}

/// Moves the first item out and returns it with the remaining items.
pub fn take_first(mut items: Vec<String>) -> (Option<String>, Vec<String>) {
    if items.is_empty() {
        return (None, items);
    }
    let first = items.remove(0);
    (Some(first), items)
}

/// Splits names into (at most `max` characters long, longer), keeping input order.
pub fn partition_by_length(names: Vec<String>, max: usize) -> (Vec<String>, Vec<String>) {
    let mut short = Vec::new();
    let mut long = Vec::new();
    for name in names {
        if name.chars().count() <= max {
            short.push(name);
        } else {
            long.push(name);
        }
    }
    (short, long)
}

/// Returns the longer string; on a tie, `a`.
pub fn longer(a: String, b: String) -> String {
    if b.len() > a.len() { b } else { a }
}
