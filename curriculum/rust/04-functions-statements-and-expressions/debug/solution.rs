fn square(x: i32) -> i32 {
    x * x
}

fn sign(x: i32) -> &'static str {
    if x > 0 {
        "positive"
    } else if x < 0 {
        "negative"
    } else {
        "zero"
    }
}

fn clamp_percent(p: i32) -> i32 {
    if p < 0 {
        return 0;
    }
    if p > 100 {
        return 100;
    }
    p
}

fn average(values: &[i32]) -> f64 {
    if values.is_empty() {
        return 0.0;
    }
    let sum: i32 = values.iter().sum();
    sum as f64 / values.len() as f64
}

fn main() {
    println!("{} {} {} {}", square(4), sign(-2), clamp_percent(140), average(&[1, 2]));
}
