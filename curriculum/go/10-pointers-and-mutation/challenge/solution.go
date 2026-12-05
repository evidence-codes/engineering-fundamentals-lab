package lab

import (
	"errors"
	"strconv"
	"strings"
)

// Swap exchanges the two integers.
func Swap(a, b *int) {
	*a, *b = *b, *a
}

// ParseInto parses text into *dest, leaving it unchanged on error.
func ParseInto(text string, dest *int) error {
	if dest == nil {
		return errors.New("dest must not be nil")
	}
	n, err := strconv.Atoi(strings.TrimSpace(text))
	if err != nil {
		return err
	}
	*dest = n
	return nil
}

// MaxPtr returns a pointer to the largest element of values, or nil.
func MaxPtr(values []int) *int {
	if len(values) == 0 {
		return nil
	}
	best := 0
	for i := range values {
		if values[i] > values[best] {
			best = i
		}
	}
	return &values[best]
}

// AppendTo appends the non-empty items to *dst.
func AppendTo(dst *[]string, items ...string) {
	for _, item := range items {
		if item != "" {
			*dst = append(*dst, item)
		}
	}
}

// ClearBoard sets every cell to '.'.
func ClearBoard(board *[3][3]rune) {
	for i := range board {
		for j := range board[i] {
			board[i][j] = '.'
		}
	}
}
