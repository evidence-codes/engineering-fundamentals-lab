package lab

import (
	"fmt"
	"unicode/utf8"
)

// Item is one inventory line. Its zero value is a valid, empty line.
type Item struct {
	Name         string
	Quantity     int
	PriceCents   int64
	Discontinued bool
}

// Describe formats an item as "<name>: <qty> @ $<dollars>.<cents>".
func Describe(it Item) string {
	name := it.Name
	if name == "" {
		name = "(unnamed)"
	}
	return fmt.Sprintf("%s: %d @ $%d.%02d", name, it.Quantity, it.PriceCents/100, it.PriceCents%100)
}

// TotalValue sums Quantity × PriceCents for items that are not discontinued.
func TotalValue(items []Item) int64 {
	var total int64
	for _, it := range items {
		if it.Discontinued {
			continue
		}
		total += int64(it.Quantity) * it.PriceCents
	}
	return total
}

// CountByName counts items per name. The result is never nil.
func CountByName(items []Item) map[string]int {
	counts := make(map[string]int, len(items))
	for _, it := range items {
		counts[it.Name]++
	}
	return counts
}

// RuneLength returns the number of characters in s.
func RuneLength(s string) int {
	return utf8.RuneCountInString(s)
}
