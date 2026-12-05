fn full_name(first: &str, last: &str) -> String {
    format!("{first} {last}")
}

fn unit_label(count: u32) -> String {
    if count == 1 { "item".to_string() } else { "items".to_string() }
}

fn summary(count: u32, first: &str, last: &str) -> String {
    format!("{} {} for {}", count, unit_label(count), full_name(first, last))
}

fn main() {
    println!("{}", summary(3, "Ada", "Lovelace"));
}
