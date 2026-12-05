package lab

import "errors"

// Swap exchanges the two integers.
func Swap(a, b *int) {
}

// ParseInto parses text into *dest, leaving it unchanged on error.
func ParseInto(text string, dest *int) error {
	return errors.New("not implemented")
}

// MaxPtr returns a pointer to the largest element of values, or nil.
func MaxPtr(values []int) *int {
	return nil
}

// AppendTo appends the non-empty items to *dst.
func AppendTo(dst *[]string, items ...string) {
}

// ClearBoard sets every cell to '.'.
func ClearBoard(board *[3][3]rune) {
}
