package lab

import "errors"

// ClassifyStatus names the class of an HTTP status code.
func ClassifyStatus(code int) string {
	return "unknown"
}

// Lookup formats an item's price.
func Lookup(prices map[string]int, item string) (string, error) {
	return "", errors.New("not implemented")
}

// IsWeekend reports whether a three-letter day name is a weekend day.
func IsWeekend(day string) (bool, error) {
	return false, errors.New("not implemented")
}

// FirstError returns the index of the first ERROR line before END.
func FirstError(lines []string) (int, bool) {
	return -1, false
}
