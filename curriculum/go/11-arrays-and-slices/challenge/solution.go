package lab

// Window returns up to size elements of values starting at start, clipped to the slice.
// A negative start or size, or a start past the end, gives an empty (non-nil) slice.
func Window(values []int, start, size int) []int {
	if start < 0 || size < 0 || start >= len(values) {
		return []int{}
	}
	end := min(start+size, len(values))
	return values[start:end]
}

// Chunk splits values into consecutive groups of size elements; the last group may be shorter.
// The groups are copies: changing values afterwards does not change them. size < 1 gives nil.
func Chunk(values []string, size int) [][]string {
	if size < 1 {
		return nil
	}
	var chunks [][]string
	for start := 0; start < len(values); start += size {
		end := min(start+size, len(values))
		chunk := make([]string, end-start)
		copy(chunk, values[start:end])
		chunks = append(chunks, chunk)
	}
	return chunks
}

// Rotate returns the grid rotated a quarter turn clockwise.
func Rotate(grid [3][3]int) [3][3]int {
	var out [3][3]int
	for row := range 3 {
		for col := range 3 {
			out[col][2-row] = grid[row][col]
		}
	}
	return out
}

// Unique returns the distinct values in order of first appearance. It never returns nil.
func Unique(values []string) []string {
	seen := make(map[string]bool, len(values))
	out := make([]string, 0, len(values))
	for _, v := range values {
		if !seen[v] {
			seen[v] = true
			out = append(out, v)
		}
	}
	return out
}
