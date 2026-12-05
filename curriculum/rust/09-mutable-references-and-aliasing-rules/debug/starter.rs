fn double_in_place(values: &mut Vec<i32>) {
    for value in values.iter_mut() {
        *value *= 2;
    }
}

/// The values, each doubled.
pub fn doubled(values: Vec<i32>) -> Vec<i32> {
    let result = values;
    double_in_place(&mut result);
    result
}

/// Appends half of every value above 10 to the end of `rows`.
pub fn append_halves(rows: &mut Vec<i32>) {
    for value in rows.iter() {
        if *value > 10 {
            rows.push(*value / 2);
        }
    }
}

/// Moves `amount` from account `from` to account `to`.
pub fn transfer(balances: &mut [i64], from: usize, to: usize, amount: i64) {
    let source = &mut balances[from];
    let target = &mut balances[to];
    *source -= amount;
    *target += amount;
}

/// Lowers every value above `max` to `max`.
pub fn cap_all(values: &mut [i32], max: i32) {
    for value in values.iter() {
        let mut value = *value;
        if value > max {
            value = max;
        }
    }
}
