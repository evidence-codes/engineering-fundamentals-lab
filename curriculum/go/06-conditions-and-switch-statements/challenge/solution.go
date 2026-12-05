package lab

import (
	"fmt"
	"strings"
)

// ClassifyStatus names the class of an HTTP status code.
func ClassifyStatus(code int) string {
	switch {
	case code >= 100 && code < 200:
		return "informational"
	case code >= 200 && code < 300:
		return "success"
	case code >= 300 && code < 400:
		return "redirect"
	case code >= 400 && code < 500:
		return "client error"
	case code >= 500 && code < 600:
		return "server error"
	default:
		return "unknown"
	}
}

// Lookup formats an item's price.
func Lookup(prices map[string]int, item string) (string, error) {
	if price, ok := prices[item]; ok {
		return fmt.Sprintf("%s: %d", item, price), nil
	}
	return "", fmt.Errorf("unknown item %q", item)
}

// IsWeekend reports whether a three-letter day name is a weekend day.
func IsWeekend(day string) (bool, error) {
	switch strings.ToLower(day) {
	case "sat", "sun":
		return true, nil
	case "mon", "tue", "wed", "thu", "fri":
		return false, nil
	default:
		return false, fmt.Errorf("unknown day %q", day)
	}
}

// FirstError returns the index of the first ERROR line before END.
func FirstError(lines []string) (int, bool) {
	for i, line := range lines {
		switch {
		case strings.HasPrefix(line, "#"):
			continue
		case line == "END":
			return -1, false
		case strings.HasPrefix(line, "ERROR"):
			return i, true
		}
	}
	return -1, false
}
