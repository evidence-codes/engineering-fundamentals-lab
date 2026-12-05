package lab

import (
	"fmt"
	"strings"
)

// ParsePair parses a "key=value" setting.
func ParsePair(s string) (key, value string, err error) {
	k, v, found := strings.Cut(s, "=")
	if !found {
		return "", "", fmt.Errorf("parse %q: missing '='", s)
	}
	k = strings.TrimSpace(k)
	if k == "" {
		return "", "", fmt.Errorf("parse %q: empty key", s)
	}
	return k, strings.TrimSpace(v), nil
}

// SplitBill splits totalCents between people as evenly as possible.
func SplitBill(totalCents, people int) ([]int, error) {
	if people < 1 {
		return nil, fmt.Errorf("split bill: need at least one person, got %d", people)
	}
	if totalCents < 0 {
		return nil, fmt.Errorf("split bill: total must not be negative, got %d", totalCents)
	}
	base, extra := totalCents/people, totalCents%people
	shares := make([]int, people)
	for i := range shares {
		shares[i] = base
		if i < extra {
			shares[i]++
		}
	}
	return shares, nil
}
