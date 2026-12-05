fn has_ready(states: &[&str]) -> bool {
    let mut found = 0;
    for state in states {
        if *state == "ready" {
            found = 1;
        }
    }
    if found { true } else { false }
}

fn first_negative(values: &[i32]) -> i32 {
    for v in values {
        if *v < 0 {
            break *v;
        }
    }
    0
}

fn count_down(n: u32) -> Vec<u32> {
    let mut out = Vec::new();
    let mut i = n;
    while i >= 0 {
        out.push(i);
        i -= 1;
    }
    out
}

fn index_of(haystack: &[i32], needle: i32) -> Option<usize> {
    for i in 0..=haystack.len() {
        if haystack[i] == needle {
            return Some(i);
        }
    }
    None
}

fn main() {
    println!("{:?}", count_down(3));
}
