/// The first line of the text, without its line ending.
pub fn first_line(text: &str) -> &str {
    text.lines().next().unwrap_or("")
}

/// The sum of the values at positions 1 and 2 (0 if there are fewer than 3 values).
pub fn sum_second_and_third(values: &[i32]) -> i32 {
    if values.len() < 3 {
        return 0;
    }
    let part: &[i32] = &values[1..3];
    part.iter().sum()
}

/// At most `max` characters of the text, followed by "…" when it was shortened.
pub fn preview(text: &str, max: usize) -> String {
    match text.char_indices().nth(max) {
        Some((cut, _)) => format!("{}…", &text[..cut]),
        None => text.to_string(),
    }
}

/// Page `page` (from 0) of `size` items; a short last page; an empty slice past the end.
pub fn page(values: &[i32], page: usize, size: usize) -> &[i32] {
    let start = page.saturating_mul(size).min(values.len());
    let end = start.saturating_add(size).min(values.len());
    &values[start..end]
}
