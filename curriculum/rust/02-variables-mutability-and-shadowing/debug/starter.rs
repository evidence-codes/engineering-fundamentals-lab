const BONUS: usize = 2;

fn score_words(words: &[&str]) -> usize {
    let total = 0;
    for word in words {
        let score = word.len();
        if word.len() > 5 {
            score += BONUS;
        }
        let total = total + score;
    }
    total
}

fn longest<'a>(words: &[&'a str]) -> &'a str {
    let mut best = "";
    for word in words {
        if word.len() >= best.len() {
            best = word;
        }
    }
    best
}

fn main() {
    println!("{}", score_words(&["rust", "borrowing"]));
}
