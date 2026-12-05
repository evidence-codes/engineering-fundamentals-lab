package lab

import (
	"fmt"
	"strconv"
	"strings"
)

// Port reads PORT from env: 8080 when it is missing, an error when it is not a number from 1 to 65535.
func Port(env map[string]string) (int, error) {
	port := 8080
	var err error
	if raw, ok := env["PORT"]; ok {
		port, err = strconv.Atoi(raw)
		if err == nil && (port < 1 || port > 65535) {
			err = fmt.Errorf("port %d out of range", port)
		}
	}
	return port, err
}

// Unique returns the words without repeats, in first-seen order.
func Unique(words []string) []string {
	seen := map[string]bool{}
	var out []string
	for _, word := range words {
		if !seen[word] {
			seen[word] = true
			out = append(out, word)
		}
	}
	return out
}

// CleanAll trims every part.
func CleanAll(parts []string) []string {
	cleaned := make([]string, 0, len(parts))
	for _, part := range parts {
		cleaned = append(cleaned, strings.TrimSpace(part))
	}
	return cleaned
}

// IndexOf returns the index of target in words, or -1.
func IndexOf(words []string, target string) int {
	found := -1
	for i, word := range words {
		if word == target {
			found = i
			break
		}
	}
	return found
}
