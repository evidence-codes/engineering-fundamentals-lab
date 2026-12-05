fn to_percent(value: u16, max: u16) -> Option<u8> {
    if max == 0 || value > max {
        return None;
    }
    let percent = u32::from(value) * 100 / u32::from(max);
    u8::try_from(percent).ok()
}

fn min_max(readings: [i32; 5]) -> (i32, i32) {
    let mut min = readings[0];
    let mut max = readings[0];
    for reading in readings {
        if reading < min {
            min = reading;
        }
        if reading > max {
            max = reading;
        }
    }
    (min, max)
}

fn classify(c: char) -> &'static str {
    if c.is_ascii_digit() {
        "digit"
    } else if c.is_alphabetic() {
        "letter"
    } else if c.is_whitespace() {
        "space"
    } else {
        "other"
    }
}

fn checked_total(values: &[u8]) -> Option<u8> {
    let mut total: u8 = 0;
    for &value in values {
        total = total.checked_add(value)?;
    }
    Some(total)
}

fn main() {
    println!("{:?}", to_percent(30, 120));
    println!("{:?}", min_max([3, -1, 7, 0, 2]));
}
