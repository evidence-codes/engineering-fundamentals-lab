package lab

// Item is one inventory line. Its zero value is a valid, empty line.
type Item struct {
	Name         string
	Quantity     int
	PriceCents   int64
	Discontinued bool
}

// Describe formats an item as "<name>: <qty> @ $<dollars>.<cents>".
func Describe(it Item) string {
	return ""
}

// TotalValue sums Quantity × PriceCents for items that are not discontinued.
func TotalValue(items []Item) int64 {
	return 0
}

// CountByName counts items per name. The result is never nil.
func CountByName(items []Item) map[string]int {
	return nil
}

// RuneLength returns the number of characters in s.
func RuneLength(s string) int {
	return len(s)
}
