/// The sizes of i32, String and [u8; 16], computed with std::mem::size_of.
pub fn stack_sizes() -> [usize; 3] {
    [0, 0, 0]
}

/// Each point's coordinates multiplied by `factor`.
pub fn scale_points(points: [(i32, i32); 3], factor: i32) -> [(i32, i32); 3] {
    points
}

/// Each word `times` times in a row.
pub fn repeat_each(words: &[String], times: usize) -> Vec<String> {
    Vec::new()
}

/// The original document and a version with every `find` replaced by `replace`.
pub fn edit_with_backup(doc: String, find: &str, replace: &str) -> (String, String) {
    (String::new(), doc)
}
