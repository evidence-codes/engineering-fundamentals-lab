fn sum_positive(values: &[i32]) -> i32 {
    let mut total = 0;
    for &value in values {
        if value > 0 {
            total += value;
        }
    }
    total
}

fn countdown(from: u32, step: u32) -> Vec<u32> {
    if step == 0 {
        return Vec::new();
    }
    let mut result = Vec::new();
    for value in (0..=from).rev().step_by(step as usize) {
        result.push(value);
    }
    result
}

fn collatz_steps(n: u64) -> Option<u32> {
    if n == 0 {
        return None;
    }
    let mut current = n;
    let mut steps = 0;
    let total = loop {
        if current == 1 {
            break steps;
        }
        current = if current % 2 == 0 { current / 2 } else { 3 * current + 1 };
        steps += 1;
    };
    Some(total)
}

fn find_in_grid(grid: &[[u8; 3]; 3], target: u8) -> Option<(usize, usize)> {
    for (r, row) in grid.iter().enumerate() {
        for (c, &cell) in row.iter().enumerate() {
            if cell == target {
                return Some((r, c));
            }
        }
    }
    None
}

fn main() {
    println!("{:?}", countdown(10, 3));
    println!("{:?}", collatz_steps(6));
}
