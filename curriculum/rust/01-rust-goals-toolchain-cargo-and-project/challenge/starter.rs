fn celsius_to_fahrenheit(celsius: f64) -> f64 {
    // TODO: apply F = C * 9/5 + 32
    0.0
}

fn format_reading(label: &str, celsius: f64) -> String {
    // TODO: build "label: C°C / F°F" with one decimal place for each value
    String::new()
}

fn main() {
    println!("{}", format_reading("lab", 21.5));
}
