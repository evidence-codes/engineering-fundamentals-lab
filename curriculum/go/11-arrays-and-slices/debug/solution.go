package lab

import "slices"

// LastThree returns the last three values; with fewer than three, the missing ones at the front are 0.
func LastThree(values []int) [3]int {
	var out [3]int
	n := min(3, len(values))
	copy(out[3-n:], values[len(values)-n:])
	return out
}

// SameOrder reports whether a and b contain the same strings in the same order.
func SameOrder(a, b []string) bool {
	return slices.Equal(a, b)
}

// Reversed returns a reversed copy of values and leaves values unchanged.
func Reversed(values []int) []int {
	out := slices.Clone(values)
	slices.Reverse(out)
	return out
}

// Inner returns values without its first and last elements; it is empty for fewer than three values.
func Inner(values []int) []int {
	if len(values) < 3 {
		return []int{}
	}
	return values[1 : len(values)-1]
}
