package lab

// Squares returns [0, 1, 4, ..., (n-1)²] using a single allocation. n < 1 gives an empty slice.
func Squares(n int) []int {
	return nil
}

// Filter keeps the values for which keep returns true, reusing values' backing array (no allocation).
func Filter(values []int, keep func(int) bool) []int {
	return nil
}

// Extend returns base followed by extra. It never writes into base's backing array,
// even when base has spare capacity, so two Extend calls on one base cannot interfere.
func Extend(base []int, extra ...int) []int {
	return base
}

// Insert returns values with v inserted at index i; i is clamped to [0, len(values)].
func Insert(values []string, i int, v string) []string {
	return values
}
