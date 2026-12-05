package lab

// Total returns the sum of the values.
func Total(values []int) int {
	total := 0
	for i, v := range values {
		total += v
	}
	return total
}

// DoubleAll doubles every value in place.
func DoubleAll(values []int) {
	for _, v := range values {
		v *= 2
	}
}

// CountChar counts how many times c appears in s.
func CountChar(s string, c rune) int {
	count := 0
	for i := 0; i < len(s); i++ {
		if rune(s[i]) == c {
			count++
		}
	}
	return count
}

// PairSums returns the sums of adjacent pairs.
func PairSums(values []int) []int {
	var sums []int
	for i := 0; i < len(values); i++ {
		sums = append(sums, values[i]+values[i+1])
	}
	return sums
}
