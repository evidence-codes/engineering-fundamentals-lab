fn order_total(quantity: u32, unit_price: f64) -> f64 {
    quantity as f64 * unit_price
}

fn receipt(quantity: u32, unit_price: f64) -> String {
    let total = order_total(quantity, unit_price);
    format!("{} × {:.2} = {:.2}", quantity, unit_price, total)
}

fn main() {
    println!("{}", receipt(3, 2.5));
}
