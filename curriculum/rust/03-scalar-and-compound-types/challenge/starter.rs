fn to_percent(value: u16, max: u16) -> Option<u8> {
    // TODO: guard the inputs, then calculate without overflowing
    None
}

fn min_max(readings: [i32; 5]) -> (i32, i32) {
    // TODO
    (0, 0)
}

fn classify(c: char) -> &'static str {
    // TODO
    "other"
}

fn checked_total(values: &[u8]) -> Option<u8> {
    // TODO: None if the sum does not fit in a u8
    Some(0)
}

fn main() {
    println!("{:?}", to_percent(30, 120));
    println!("{:?}", min_max([3, -1, 7, 0, 2]));
}
