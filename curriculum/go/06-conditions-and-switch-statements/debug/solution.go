package lab

// HasItems reports whether count is greater than zero.
func HasItems(count int) bool {
	if count > 0 {
		return true
	}
	return false
}

// Cached returns the cached value or "miss".
func Cached(cache map[string]string, key string) string {
	if v, ok := cache[key]; ok {
		return v
	}
	return "miss"
}

// IsWeekend reports whether day is "sat" or "sun".
func IsWeekend(day string) bool {
	switch day {
	case "sat", "sun":
		return true
	}
	return false
}

// CountUntilEnd counts the lines before the first "END".
func CountUntilEnd(lines []string) int {
	count := 0
	for _, line := range lines {
		switch line {
		case "END":
			return count
		default:
			count++
		}
	}
	return count
}
