/// The text trimmed and upper-cased.
pub fn shout(text: &str) -> String {
    text.trim().to_uppercase()
}

fn count_all(words: &[String]) -> usize {
    words.iter().map(|word| word.len()).sum()
}

/// The first word (or "" when there are none) and the total length of all words.
pub fn first_and_total(words: Vec<String>) -> (String, usize) {
    let first = words.first().map_or("", |word| word.as_str());
    let total = count_all(&words);
    (first.to_string(), total)
}

/// The shortest name after trimming surrounding whitespace ("" when there are none).
pub fn shortest_trimmed(names: &[String]) -> String {
    let mut best: Option<&str> = None;
    for name in names {
        let trimmed = name.trim();
        if best.map_or(true, |current| trimmed.len() < current.len()) {
            best = Some(trimmed);
        }
    }
    best.unwrap_or("").to_string()
}
