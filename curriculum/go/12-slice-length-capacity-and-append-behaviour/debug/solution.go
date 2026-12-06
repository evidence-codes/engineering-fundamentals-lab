package lab

// Doubled returns each value times two.
func Doubled(values []int) []int {
	out := make([]int, 0, len(values))
	for _, v := range values {
		out = append(out, v*2)
	}
	return out
}

// Concat returns a followed by b.
func Concat(a, b []int) []int {
	return append(a, b...)
}

// Paths returns prefix + each name, as separate slices: Paths([api], [users, orders]) = [[api users] [api orders]].
func Paths(prefix []string, names []string) [][]string {
	var out [][]string
	for _, name := range names {
		out = append(out, append(prefix[:len(prefix):len(prefix)], name))
	}
	return out
}

// Track records every value in log, if it is positive, and returns the log.
func Track(log []int, values ...int) []int {
	for _, v := range values {
		if v > 0 {
			log = append(log, v)
		}
	}
	return log
}
