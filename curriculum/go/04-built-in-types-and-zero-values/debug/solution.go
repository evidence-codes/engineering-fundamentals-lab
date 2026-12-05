package lab

import (
	"strings"
	"unicode/utf8"
)

// Total sums quantity × price for every product in quantities.
func Total(prices map[string]int64, quantities map[string]int) int64 {
	var total int64
	for name, q := range quantities {
		total += int64(q) * prices[name]
	}
	return total
}

// Index maps each word to the positions where it appears.
func Index(words []string) map[string][]int {
	index := make(map[string][]int)
	for i, w := range words {
		index[w] = append(index[w], i)
	}
	return index
}

// Initial returns the upper-case first character of name.
func Initial(name string) string {
	if name == "" {
		return ""
	}
	r, _ := utf8.DecodeRuneInString(name)
	return strings.ToUpper(string(r))
}
