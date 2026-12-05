package lab

// Counter returns a counter and a function that resets it.
func Counter() (next func() int, reset func()) {
	count := 0
	next = func() int {
		count++
		return count
	}
	reset = func() { count = 0 }
	return next, reset
}

// Memoize caches f's results and reports how many times f really ran.
func Memoize(f func(int) int) (cached func(int) int, calls func() int) {
	cache := map[int]int{}
	runs := 0
	cached = func(n int) int {
		if v, ok := cache[n]; ok {
			return v
		}
		runs++
		v := f(n)
		cache[n] = v
		return v
	}
	calls = func() int { return runs }
	return cached, calls
}

// Compose applies fs from left to right.
func Compose(fs ...func(string) string) func(string) string {
	return func(s string) string {
		for _, f := range fs {
			s = f(s)
		}
		return s
	}
}

// Filter keeps the values for which keep returns true; a nil keep keeps everything.
func Filter(values []int, keep func(int) bool) []int {
	var kept []int
	for _, v := range values {
		if keep == nil || keep(v) {
			kept = append(kept, v)
		}
	}
	return kept
}
