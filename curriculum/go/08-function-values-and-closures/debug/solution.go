package lab

import "strconv"

// Map applies f to every value.
func Map(values []int, f func(int) int) []int {
	out := make([]int, 0, len(values))
	for _, v := range values {
		out = append(out, f(v))
	}
	return out
}

// Labels formats each value as "#<n>".
func Labels(values []int) []string {
	labels := make([]string, 0, len(values))
	for _, v := range values {
		labels = append(labels, "#"+strconv.Itoa(v))
	}
	return labels
}

// NewCounter returns a function that returns 1, 2, 3, … on successive calls.
func NewCounter() func() int {
	count := 0
	return func() int {
		count++
		return count
	}
}

// AboveEach returns one predicate per limit: predicate i reports whether n > limits[i].
func AboveEach(limits []int) []func(int) bool {
	var predicates []func(int) bool
	for _, l := range limits {
		predicates = append(predicates, func(n int) bool { return n > l })
	}
	return predicates
}

// Process calls handle for every item and then onDone with the count, if onDone is set.
func Process(items []string, handle func(string), onDone func(int)) {
	for _, item := range items {
		handle(item)
	}
	if onDone != nil {
		onDone(len(items))
	}
}
