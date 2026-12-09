package lab

import (
	"fmt"
	"strings"
)

// Greeting returns "Hello, <name>!" for the trimmed name, or "Hello, stranger!" when it is blank.
func Greeting(name string) string {
	trimmed := strings.TrimSpace(name)
	if trimmed == "" {
		return "Hello, stranger!"
	}
	return "Hello, " + trimmed + "!"
}

// PriceTag formats a name and a price with two decimals, e.g. "Tea: 3.50".
func PriceTag(name string, price float64) string {
	return fmt.Sprintf("%s: %.2f", name, price)
}

// SumEven returns the sum of the even numbers in nums.
func SumEven(nums []int) int {
	total := 0
	for _, n := range nums {
		if n%2 == 0 {
			total += n
		}
	}
	return total
}
