package lab

import (
	"errors"
	"fmt"
	"strconv"
	"strings"
)

// ParseAge converts user input to an age between 0 and 150.
func ParseAge(s string) (int, error) {
	n, err := strconv.Atoi(strings.TrimSpace(s))
	if err != nil {
		return 0, fmt.Errorf("age %q is not a whole number", s)
	}
	if n < 0 || n > 150 {
		return 0, errors.New("age must be between 0 and 150")
	}
	return n, nil
}

// Initials returns the upper-cased first letter of each word in name.
func Initials(name string) string {
	result := ""
	for _, word := range strings.Fields(name) {
		result += strings.ToUpper(word[:1])
	}
	return result
}

// MostCommonWord returns the most frequent lower-cased word (earliest on a tie), or "", false for no words.
func MostCommonWord(text string) (string, bool) {
	words := strings.Fields(strings.ToLower(text))
	if len(words) == 0 {
		return "", false
	}
	counts := make(map[string]int)
	for _, w := range words {
		counts[w]++
	}
	best := words[0]
	for _, w := range words {
		if counts[w] > counts[best] {
			best = w
		}
	}
	return best, true
}
