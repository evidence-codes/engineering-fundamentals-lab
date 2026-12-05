fn celsius_to_fahrenheit(celsius: f64) -> f64 {
    celsius * 9.0 / 5.0 + 32.0
}

fn format_reading(label: &str, celsius: f64) -> String {
    format!("{label}: {:.1}°C / {:.1}°F", celsius, celsius_to_fahrenheit(celsius))
}

fn main() {
    println!("{}", format_reading("lab", 21.5));
}
