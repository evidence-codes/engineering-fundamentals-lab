fn round_cents(value: f64) -> f64 {
    // TODO
    value
}

fn discounted_price(price: f64, percent: f64) -> Option<f64> {
    // TODO: guard invalid inputs, then return the discounted, rounded price
    None
}

fn shipping_cost(weight_kg: f64, express: bool) -> f64 {
    // TODO
    0.0
}

fn order_total(prices: &[f64], percent: f64, weight_kg: f64, express: bool) -> Option<f64> {
    // TODO: compose the functions above
    None
}

fn main() {
    println!("{:?}", order_total(&[19.99, 5.0], 10.0, 2.0, false));
}
