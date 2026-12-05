/// A label with a priority from 0 (lowest).
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Label {
    pub text: String,
    pub priority: u8,
}

/// Returns the label unchanged, and a copy with its priority raised by one.
pub fn promote(label: Label) -> (Label, Label) {
    let mut raised = label;
    raised.priority += 1;
    (label, raised)
}

fn greeting(prefix: &str, name: String) -> String {
    format!("{prefix}, {name}!")
}

/// One greeting per prefix, all for the same name.
pub fn greet_all(name: String, prefixes: &[&str]) -> Vec<String> {
    let mut out = Vec::new();
    for prefix in prefixes {
        out.push(greeting(prefix, name));
    }
    out
}

/// The tags with `tag` added at the end.
pub fn add_tag(tags: Vec<String>, tag: &str) -> Vec<String> {
    let mut updated = tags.clone();
    updated.push(tag.to_string());
    tags
}

/// The readings with every value above `max` lowered to `max`.
pub fn clamp_all(readings: [i32; 4], max: i32) -> [i32; 4] {
    let mut clamped = readings;
    for i in 0..clamped.len() {
        if clamped[i] > max {
            clamped[i] = max;
        }
    }
    readings
}
