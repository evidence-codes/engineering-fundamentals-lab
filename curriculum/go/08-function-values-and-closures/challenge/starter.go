package lab

// Counter returns a counter and a function that resets it.
func Counter() (next func() int, reset func()) {
	return func() int { return 0 }, func() {}
}

// Memoize caches f's results and reports how many times f really ran.
func Memoize(f func(int) int) (cached func(int) int, calls func() int) {
	return f, func() int { return 0 }
}

// Compose applies fs from left to right.
func Compose(fs ...func(string) string) func(string) string {
	return func(s string) string { return s }
}

// Filter keeps the values for which keep returns true; a nil keep keeps everything.
func Filter(values []int, keep func(int) bool) []int {
	return nil
}
