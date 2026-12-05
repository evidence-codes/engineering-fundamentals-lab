const MAX_READINGS: usize = 24;

fn parse_temperature(input: &str) -> Option<i32> {
    let input = input.trim();
    let input = input.strip_suffix('C')?;
    let input = input.trim();
    input.parse().ok()
}

fn running_totals(values: &[i32]) -> Vec<i32> {
    let mut total = 0;
    let mut totals = Vec::new();
    for value in values.iter().take(MAX_READINGS) {
        total += value;
        totals.push(total);
    }
    totals
}

fn main() {
    println!("{:?}", parse_temperature(" 21C"));
    println!("{:?}", running_totals(&[3, 4, -2]));
}
