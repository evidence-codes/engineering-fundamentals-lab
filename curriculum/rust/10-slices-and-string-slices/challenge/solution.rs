/// Everything except the first and last element.
pub fn middle(values: &[i32]) -> &[i32] {
    if values.len() < 3 {
        return &[];
    }
    &values[1..values.len() - 1]
}

/// The first `max_chars` characters of `text`.
pub fn truncate_chars(text: &str, max_chars: usize) -> &str {
    match text.char_indices().nth(max_chars) {
        Some((byte_index, _)) => &text[..byte_index],
        None => text,
    }
}

/// "Key: value" → (key, value), trimmed.
pub fn header(line: &str) -> Option<(&str, &str)> {
    let (key, value) = line.split_once(':')?;
    let key = key.trim();
    if key.is_empty() {
        return None;
    }
    Some((key, value.trim()))
}

/// The sums of each run of `width` consecutive values.
pub fn moving_sums(values: &[i32], width: usize) -> Vec<i32> {
    if width == 0 {
        return Vec::new();
    }
    values.windows(width).map(|window| window.iter().sum()).collect()
}
