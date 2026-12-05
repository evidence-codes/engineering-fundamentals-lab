package lab

// Double doubles the int that n points to.
func Double(n *int) {
	*n *= 2
}

// Discount lowers the price of item by pct percent, if the item exists.
func Discount(prices map[string]int, item string, pct int) {
	if _, ok := prices[item]; !ok {
		return
	}
	prices[item] -= prices[item] * pct / 100
}

// Pointers returns a pointer to each element of values, so callers can change the elements.
func Pointers(values []int) []*int {
	var out []*int
	for i := range values {
		out = append(out, &values[i])
	}
	return out
}

// Bump adds one to the counter for key, creating it at 1 if it does not exist.
func Bump(counts map[string]*int, key string) {
	p, ok := counts[key]
	if !ok {
		p = new(int)
		counts[key] = p
	}
	*p++
}
