fn round_cents(value: f64) -> f64 {
    (value * 100.0).round() / 100.0
}

fn discounted_price(price: f64, percent: f64) -> Option<f64> {
    if price < 0.0 || !(0.0..=100.0).contains(&percent) {
        return None;
    }
    Some(round_cents(price * (1.0 - percent / 100.0)))
}

fn shipping_cost(weight_kg: f64, express: bool) -> f64 {
    let base = if weight_kg <= 1.0 {
        4.0
    } else if weight_kg <= 5.0 {
        8.0
    } else {
        8.0 + (weight_kg - 5.0).ceil() * 1.5
    };
    if express { base * 2.0 } else { base }
}

fn order_total(prices: &[f64], percent: f64, weight_kg: f64, express: bool) -> Option<f64> {
    let subtotal: f64 = prices.iter().sum();
    let discounted = discounted_price(subtotal, percent)?;
    Some(round_cents(discounted + shipping_cost(weight_kg, express)))
}

fn main() {
    println!("{:?}", order_total(&[19.99, 5.0], 10.0, 2.0, false));
}
