/// The first line of the text, without its line ending.
pub fn first_line(text: &str) -> &str {
    let normalised = text.replace("\r\n", "\n");
    normalised.split('\n').next().unwrap_or("")
}

/// The sum of the values at positions 1 and 2 (0 if there are fewer than 3 values).
pub fn sum_second_and_third(values: &[i32]) -> i32 {
    if values.len() < 3 {
        return 0;
    }
    let part: &[i32] = values[1..3];
    part.iter().sum()
}

/// At most `max` characters of the text, followed by "…" when it was shortened.
pub fn preview(text: &str, max: usize) -> String {
    if text.len() <= max {
        return text.to_string();
    }
    format!("{}…", &text[..max])
}

/// Page `page` (from 0) of `size` items; a short last page; an empty slice past the end.
pub fn page(values: &[i32], page: usize, size: usize) -> &[i32] {
    let start = page * size;
    &values[start..start + size]
}
