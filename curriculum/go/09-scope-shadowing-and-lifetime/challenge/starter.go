package lab

import "errors"

// ParseOrder parses "item:quantity:unitCents" and returns the item and total cents.
func ParseOrder(line string) (item string, cents int, err error) {
	return "", 0, errors.New("not implemented")
}

// Total sums the order totals of all non-blank lines.
func Total(lines []string) (int, error) {
	return 0, errors.New("not implemented")
}

// Unique returns the words without repeats, in first-seen order.
func Unique(words []string) []string {
	return nil
}

// Tally counts words; counts returns a copy of the current counts.
func Tally() (add func(string), counts func() map[string]int) {
	return func(string) {}, func() map[string]int { return nil }
}
