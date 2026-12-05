package lab

import (
	"slices"
	"testing"
)

func TestSwap(t *testing.T) {
	a, b := 1, 2
	Swap(&a, &b)
	if a != 2 || b != 1 {
		t.Errorf("after Swap: a=%d b=%d", a, b)
	}
	Swap(&a, &a)
	if a != 2 {
		t.Errorf("swapping a with itself changed it to %d", a)
	}
}

func TestParseInto(t *testing.T) {
	limit := 10
	if err := ParseInto(" 25 ", &limit); err != nil || limit != 25 {
		t.Errorf("ParseInto(25) = %v, limit %d", err, limit)
	}
	if err := ParseInto("many", &limit); err == nil || limit != 25 {
		t.Errorf("a failed parse must return an error and leave the value: err %v, limit %d", err, limit)
	}
	if err := ParseInto("3", nil); err == nil {
		t.Error("a nil destination must be an error")
	}
}

func TestMaxPtrPointsIntoTheSlice(t *testing.T) {
	values := []int{3, 9, 2, 9}
	p := MaxPtr(values)
	if p == nil || *p != 9 {
		t.Fatalf("MaxPtr = %v", p)
	}
	*p = 0
	if !slices.Equal(values, []int{3, 0, 2, 9}) {
		t.Errorf("writing through the pointer should change the first maximum: %v", values)
	}
	if MaxPtr(nil) != nil {
		t.Error("MaxPtr(nil) should be nil")
	}
	negative := []int{-5, -2, -9}
	if p := MaxPtr(negative); p == nil || *p != -2 {
		t.Errorf("MaxPtr(%v) = %v", negative, p)
	}
}

func TestAppendToGrowsTheCallersSlice(t *testing.T) {
	var tags []string
	AppendTo(&tags, "go", "", "rust")
	AppendTo(&tags)
	AppendTo(&tags, "ts")
	if !slices.Equal(tags, []string{"go", "rust", "ts"}) {
		t.Errorf("tags = %q", tags)
	}
}

func TestClearBoard(t *testing.T) {
	board := [3][3]rune{{'x', 'o', 'x'}, {' ', 'x', 'o'}, {'o', ' ', 'x'}}
	ClearBoard(&board)
	for _, row := range board {
		for _, cell := range row {
			if cell != '.' {
				t.Fatalf("board after ClearBoard: %q", board)
			}
		}
	}
}
