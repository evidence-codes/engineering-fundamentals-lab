fn initial(name: &str) -> char {
    match name.chars().next() {
        Some(c) => c.to_ascii_uppercase(),
        None => "?",
    }
}

fn pixel_count(width: u8, height: u8) -> u16 {
    let total = width * height;
    total
}

fn to_byte(level: i32) -> u8 {
    level as u8
}

fn main() {
    println!("{} {} {}", initial("ada"), pixel_count(16, 9), to_byte(128));
}
