fn first_word(text: &str) -> &str {
    text.split_whitespace().next().unwrap_or("")
}

fn initials(full_name: &str) -> String {
    let mut result = String::new();
    for word in full_name.split_whitespace() {
        if let Some(first) = word.chars().next() {
            result.extend(first.to_uppercase());
            result.push('.');
        }
    }
    result
}

fn display_name(first: &str, last: &str) -> String {
    let first = first.trim();
    let last = last.trim();
    if first.is_empty() {
        last.to_string()
    } else {
        format!("{last}, {first}")
    }
}

fn main() {
    println!("{}", initials("ada king lovelace"));
}
