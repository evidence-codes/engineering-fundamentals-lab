package lab

import "slices"

// RuneOffsets returns the byte offsets at which r occurs in s.
func RuneOffsets(s string, r rune) []int {
	var offsets []int
	for i, c := range s {
		if c == r {
			offsets = append(offsets, i)
		}
	}
	return offsets
}

// ApplyDiscount reduces every price in place by percent percent, rounding down.
func ApplyDiscount(prices []int, percent int) {
	for i := range prices {
		prices[i] -= prices[i] * percent / 100
	}
}

// SortedKeys returns the map's keys in ascending order.
func SortedKeys(m map[string]int) []string {
	keys := make([]string, 0, len(m))
	for key := range m {
		keys = append(keys, key)
	}
	slices.Sort(keys)
	return keys
}

// FirstCleanRow returns the index of the first row without negative numbers, or -1.
func FirstCleanRow(rows [][]int) int {
rows:
	for i, row := range rows {
		for _, v := range row {
			if v < 0 {
				continue rows
			}
		}
		return i
	}
	return -1
}
