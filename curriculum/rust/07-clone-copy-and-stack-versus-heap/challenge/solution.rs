use std::mem::size_of;

/// The sizes of i32, String and [u8; 16], computed with std::mem::size_of.
pub fn stack_sizes() -> [usize; 3] {
    [size_of::<i32>(), size_of::<String>(), size_of::<[u8; 16]>()]
}

/// Each point's coordinates multiplied by `factor`.
pub fn scale_points(mut points: [(i32, i32); 3], factor: i32) -> [(i32, i32); 3] {
    for point in points.iter_mut() {
        point.0 *= factor;
        point.1 *= factor;
    }
    points
}

/// Each word `times` times in a row.
pub fn repeat_each(words: &[String], times: usize) -> Vec<String> {
    let mut out = Vec::with_capacity(words.len() * times);
    for word in words {
        for _ in 0..times {
            out.push(word.clone());
        }
    }
    out
}

/// The original document and a version with every `find` replaced by `replace`.
pub fn edit_with_backup(doc: String, find: &str, replace: &str) -> (String, String) {
    let edited = doc.replace(find, replace);
    (doc, edited)
}
