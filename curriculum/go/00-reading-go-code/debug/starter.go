package lab

import (
	"fmt"
	"strings"
)

// Shout returns text in upper case followed by "!".
func Shout(text string) string {
	return strings.ToUpper(text) + '!'
}

// Total returns the sum of prices.
func Total(prices []float64) float64 {
	total := 0
	for _, p := range prices {
		total += p
	}
	return total
}

// Average returns the mean of scores, or 0 when there are none.
func Average(scores []int) float64 {
	if len(scores) == 0 {
		return 0
	}
	sum := 0
	count := len(scores)
	for s := range scores {
		sum += s
	}
	return float64(sum / len(scores))
}
