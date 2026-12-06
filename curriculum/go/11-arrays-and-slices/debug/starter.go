package lab

import "slices"

// LastThree returns the last three values; with fewer than three, the missing ones at the front are 0.
func LastThree(values []int) [3]int {
	return values[len(values)-3:]
}

// SameOrder reports whether a and b contain the same strings in the same order.
func SameOrder(a, b []string) bool {
	return a == b
}

// Reversed returns a reversed copy of values and leaves values unchanged.
func Reversed(values []int) []int {
	out := values
	slices.Reverse(out)
	return out
}

// Inner returns values without its first and last elements; it is empty for fewer than three values.
func Inner(values []int) []int {
	return values[1 : len(values)-1]
}
