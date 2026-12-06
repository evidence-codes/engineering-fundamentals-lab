package lab

// Window returns up to size elements of values starting at start, clipped to the slice.
// A negative start or size, or a start past the end, gives an empty (non-nil) slice.
func Window(values []int, start, size int) []int {
	return nil
}

// Chunk splits values into consecutive groups of size elements; the last group may be shorter.
// The groups are copies: changing values afterwards does not change them. size < 1 gives nil.
func Chunk(values []string, size int) [][]string {
	return nil
}

// Rotate returns the grid rotated a quarter turn clockwise.
func Rotate(grid [3][3]int) [3][3]int {
	return grid
}

// Unique returns the distinct values in order of first appearance. It never returns nil.
func Unique(values []string) []string {
	return nil
}
