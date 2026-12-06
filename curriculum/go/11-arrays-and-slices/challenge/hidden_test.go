package lab

import (
	"slices"
	"testing"
)

func TestWindowClipsInsteadOfPanicking(t *testing.T) {
	values := []int{10, 20, 30, 40, 50}
	cases := []struct {
		start, size int
		want        []int
	}{
		{1, 3, []int{20, 30, 40}},
		{3, 10, []int{40, 50}},
		{0, 0, []int{}},
		{5, 1, []int{}},
		{9, 2, []int{}},
		{-1, 2, []int{}},
		{2, -1, []int{}},
	}
	for _, c := range cases {
		got := Window(values, c.start, c.size)
		if got == nil || !slices.Equal(got, c.want) {
			t.Errorf("Window(%v, %d, %d) = %#v, want %v", values, c.start, c.size, got, c.want)
		}
	}
	if got := Window(nil, 0, 3); got == nil || len(got) != 0 {
		t.Errorf("Window(nil, 0, 3) = %#v, want an empty non-nil slice", got)
	}
}

func TestWindowIsAViewOfTheInput(t *testing.T) {
	values := []int{1, 2, 3, 4}
	w := Window(values, 1, 2)
	if len(w) != 2 {
		t.Fatalf("Window(values, 1, 2) = %v", w)
	}
	w[0] = 99
	if values[1] != 99 {
		t.Errorf("Window should return a slice of values, not a copy: values = %v", values)
	}
}

func TestChunkMakesIndependentGroups(t *testing.T) {
	values := []string{"a", "b", "c", "d", "e"}
	got := Chunk(values, 2)
	want := [][]string{{"a", "b"}, {"c", "d"}, {"e"}}
	if !slices.EqualFunc(got, want, slices.Equal) {
		t.Fatalf("Chunk(%q, 2) = %q, want %q", values, got, want)
	}
	values[0] = "changed"
	if got[0][0] != "a" {
		t.Errorf("chunks must be copies; after changing the input, chunk 0 is %q", got[0])
	}
	if got := Chunk(values, 5); len(got) != 1 || len(got[0]) != 5 {
		t.Errorf("Chunk(values, 5) = %q", got)
	}
	if got := Chunk(values, 0); got != nil {
		t.Errorf("Chunk(values, 0) = %q, want nil", got)
	}
	if got := Chunk(nil, 3); len(got) != 0 {
		t.Errorf("Chunk(nil, 3) = %q, want no chunks", got)
	}
}

func TestRotateReturnsANewGrid(t *testing.T) {
	grid := [3][3]int{{1, 2, 3}, {4, 5, 6}, {7, 8, 9}}
	want := [3][3]int{{7, 4, 1}, {8, 5, 2}, {9, 6, 3}}
	if got := Rotate(grid); got != want {
		t.Errorf("Rotate = %v, want %v", got, want)
	}
	if grid != [3][3]int{{1, 2, 3}, {4, 5, 6}, {7, 8, 9}} {
		t.Errorf("Rotate changed its input: %v", grid)
	}
	if got := Rotate(Rotate(Rotate(Rotate(grid)))); got != grid {
		t.Errorf("four rotations should give the original grid, got %v", got)
	}
}

func TestUniqueKeepsFirstAppearance(t *testing.T) {
	got := Unique([]string{"go", "rust", "go", "ts", "rust", ""})
	if !slices.Equal(got, []string{"go", "rust", "ts", ""}) {
		t.Errorf("Unique = %q", got)
	}
	if got := Unique(nil); got == nil || len(got) != 0 {
		t.Errorf("Unique(nil) = %#v, want an empty non-nil slice", got)
	}
}
