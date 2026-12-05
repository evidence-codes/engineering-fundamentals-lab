/// The longest whitespace-separated word; the first on a tie; "" when there are none.
pub fn longest_word(text: &str) -> &str {
    let mut longest = "";
    for word in text.split_whitespace() {
        if word.len() > longest.len() {
            longest = word;
        }
    }
    longest
}

/// How many words start with `prefix`.
pub fn count_with_prefix(words: &[String], prefix: &str) -> usize {
    words.iter().filter(|word| word.starts_with(prefix)).count()
}

/// The trimmed rest of the first line starting with "ERROR:".
pub fn first_error(lines: &[String]) -> Option<&str> {
    lines.iter().find_map(|line| line.strip_prefix("ERROR:")).map(str::trim)
}

/// The upper-cased first character of each non-empty name.
pub fn initials(names: &[&str]) -> String {
    let mut out = String::new();
    for name in names {
        if let Some(first) = name.chars().next() {
            out.extend(first.to_uppercase());
        }
    }
    out
}
