package lab

// Squares returns [0, 1, 4, ..., (n-1)²] using a single allocation. n < 1 gives an empty slice.
func Squares(n int) []int {
	out := make([]int, 0, max(n, 0))
	for i := range n {
		out = append(out, i*i)
	}
	return out
}

// Filter keeps the values for which keep returns true, reusing values' backing array (no allocation).
func Filter(values []int, keep func(int) bool) []int {
	out := values[:0]
	for _, v := range values {
		if keep(v) {
			out = append(out, v)
		}
	}
	return out
}

// Extend returns base followed by extra. It never writes into base's backing array,
// even when base has spare capacity, so two Extend calls on one base cannot interfere.
func Extend(base []int, extra ...int) []int {
	return append(base[:len(base):len(base)], extra...)
}

// Insert returns values with v inserted at index i; i is clamped to [0, len(values)].
func Insert(values []string, i int, v string) []string {
	i = min(max(i, 0), len(values))
	values = append(values, "")
	copy(values[i+1:], values[i:])
	values[i] = v
	return values
}
