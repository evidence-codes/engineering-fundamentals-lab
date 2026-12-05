/// Total length of the words plus one separator between each pair.
pub fn count_with_separators(words: Vec<String>) -> usize {
    let count = words.len();
    let mut total = 0;
    for word in words {
        total += word.len();
    }
    total + count.saturating_sub(1)
}

/// The first word, or an empty string.
pub fn first_word(words: Vec<String>) -> String {
    words.into_iter().next().unwrap_or_default()
}

fn push_line(mut report: String, line: String) -> String {
    report.push_str(&line);
    report.push('\n');
    report
}

/// Every line followed by a newline.
pub fn build_report(lines: Vec<String>) -> String {
    let mut report = String::new();
    for line in lines {
        report = push_line(report, line);
    }
    report
}

/// All of first's items followed by all of second's.
pub fn merge(first: Vec<String>, second: Vec<String>) -> Vec<String> {
    let mut out = first;
    for item in second {
        out.push(item);
    }
    out
}
