/// Running statistics over recorded values.
#[derive(Debug, Clone)]
pub struct Stats {
    count: u32,
    total: i64,
    min: i64,
    max: i64,
}

impl Default for Stats {
    fn default() -> Self {
        Self::new()
    }
}

impl Stats {
    pub fn new() -> Self {
        Self { count: 0, total: 0, min: i64::MAX, max: i64::MIN }
    }

    pub fn record(&mut self, value: i64) {
        self.count += 1;
        self.total += value;
        self.min = self.min.min(value);
        self.max = self.max.max(value);
    }

    pub fn count(&self) -> u32 {
        self.count
    }

    /// The smallest and largest values recorded, or None before any value.
    pub fn range(&self) -> Option<(i64, i64)> {
        if self.count == 0 { None } else { Some((self.min, self.max)) }
    }

    /// "n=3 min=1 max=9 mean=4.33", or "n=0" when empty.
    pub fn summary(&self) -> String {
        match self.range() {
            None => "n=0".to_string(),
            Some((min, max)) => format!("n={} min={min} max={max} mean={:.2}", self.count, self.total as f64 / f64::from(self.count)),
        }
    }

    pub fn report(&self) -> String {
        format!("[stats] {}", self.summary())
    }
}

/// Keeps every value as well as the statistics.
#[derive(Debug, Default)]
pub struct Recorder {
    pub stats: Stats,
    pub history: Vec<i64>,
}

impl Recorder {
    pub fn push(&mut self, value: i64) {
        self.stats.record(value);
        self.history.push(value);
    }
}
