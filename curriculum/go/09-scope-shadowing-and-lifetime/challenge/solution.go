package lab

import (
	"errors"
	"fmt"
	"maps"
	"strconv"
	"strings"
)

// ParseOrder parses "item:quantity:unitCents" and returns the item and total cents.
func ParseOrder(line string) (item string, cents int, err error) {
	fields := strings.Split(line, ":")
	if len(fields) != 3 {
		return "", 0, fmt.Errorf("want item:quantity:price, got %d fields", len(fields))
	}
	item = strings.TrimSpace(fields[0])
	if item == "" {
		return "", 0, errors.New("item is empty")
	}
	quantity, err := strconv.Atoi(strings.TrimSpace(fields[1]))
	if err != nil {
		return "", 0, fmt.Errorf("quantity %q: %w", fields[1], err)
	}
	if quantity < 0 {
		return "", 0, fmt.Errorf("quantity %d is negative", quantity)
	}
	price, err := strconv.Atoi(strings.TrimSpace(fields[2]))
	if err != nil {
		return "", 0, fmt.Errorf("price %q: %w", fields[2], err)
	}
	if price < 0 {
		return "", 0, fmt.Errorf("price %d is negative", price)
	}
	return item, quantity * price, nil
}

// Total sums the order totals of all non-blank lines.
func Total(lines []string) (int, error) {
	total := 0
	for i, line := range lines {
		if strings.TrimSpace(line) == "" {
			continue
		}
		_, cents, err := ParseOrder(line)
		if err != nil {
			return 0, fmt.Errorf("line %d: %w", i+1, err)
		}
		total += cents
	}
	return total, nil
}

// Unique returns the words without repeats, in first-seen order.
func Unique(words []string) []string {
	seen := make(map[string]bool, len(words))
	var out []string
	for _, word := range words {
		if !seen[word] {
			seen[word] = true
			out = append(out, word)
		}
	}
	return out
}

// Tally counts words; counts returns a copy of the current counts.
func Tally() (add func(string), counts func() map[string]int) {
	tally := map[string]int{}
	add = func(word string) { tally[word]++ }
	counts = func() map[string]int { return maps.Clone(tally) }
	return add, counts
}
