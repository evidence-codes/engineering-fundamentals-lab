fn double_in_place(values: &mut Vec<i32>) {
    for value in values.iter_mut() {
        *value *= 2;
    }
}

/// The values, each doubled.
pub fn doubled(values: Vec<i32>) -> Vec<i32> {
    let mut result = values;
    double_in_place(&mut result);
    result
}

/// Appends half of every value above 10 to the end of `rows`.
pub fn append_halves(rows: &mut Vec<i32>) {
    let halves: Vec<i32> = rows.iter().filter(|value| **value > 10).map(|value| value / 2).collect();
    rows.extend(halves);
}

/// Moves `amount` from account `from` to account `to`.
pub fn transfer(balances: &mut [i64], from: usize, to: usize, amount: i64) {
    balances[from] -= amount;
    balances[to] += amount;
}

/// Lowers every value above `max` to `max`.
pub fn cap_all(values: &mut [i32], max: i32) {
    for value in values.iter_mut() {
        if *value > max {
            *value = max;
        }
    }
}
