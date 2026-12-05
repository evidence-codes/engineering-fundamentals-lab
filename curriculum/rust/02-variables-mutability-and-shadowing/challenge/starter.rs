// TODO: declare MAX_READINGS

fn parse_temperature(input: &str) -> Option<i32> {
    // TODO: trim, strip the trailing 'C', trim again, parse
    None
}

fn running_totals(values: &[i32]) -> Vec<i32> {
    // TODO
    Vec::new()
}

fn main() {
    println!("{:?}", parse_temperature(" 21C"));
    println!("{:?}", running_totals(&[3, 4, -2]));
}
