fn has_ready(states: &[&str]) -> bool {
    let mut found = false;
    for state in states {
        if *state == "ready" {
            found = true;
        }
    }
    found
}

fn first_negative(values: &[i32]) -> i32 {
    for v in values {
        if *v < 0 {
            return *v;
        }
    }
    0
}

fn count_down(n: u32) -> Vec<u32> {
    let mut out = Vec::new();
    for i in (0..=n).rev() {
        out.push(i);
    }
    out
}

fn index_of(haystack: &[i32], needle: i32) -> Option<usize> {
    for (i, value) in haystack.iter().enumerate() {
        if *value == needle {
            return Some(i);
        }
    }
    None
}

fn main() {
    println!("{:?}", count_down(3));
}
