package lab

import (
	"slices"
	"testing"
)

func TestLabels(t *testing.T) {
	if got := Labels([]int{3, 10, -1}); !slices.Equal(got, []string{"#3", "#10", "#-1"}) {
		t.Errorf("Labels = %q", got)
	}
	if got := Map([]int{1, 2}, func(n int) int { return n * 10 }); !slices.Equal(got, []int{10, 20}) {
		t.Errorf("Map = %v", got)
	}
}

func TestNewCounterRemembers(t *testing.T) {
	next := NewCounter()
	got := []int{next(), next(), next()}
	if !slices.Equal(got, []int{1, 2, 3}) {
		t.Errorf("three calls = %v, want [1 2 3]", got)
	}
}

func TestAboveEachUsesItsOwnLimit(t *testing.T) {
	predicates := AboveEach([]int{1, 5, 10})
	if len(predicates) != 3 {
		t.Fatalf("got %d predicates, want 3", len(predicates))
	}
	got := []bool{predicates[0](3), predicates[1](3), predicates[2](3)}
	if want := []bool{true, false, false}; !slices.Equal(got, want) {
		t.Errorf("predicates applied to 3 = %v, want %v", got, want)
	}
}

func TestProcessWithAndWithoutOnDone(t *testing.T) {
	var seen []string
	var done int
	Process([]string{"a", "b"}, func(s string) { seen = append(seen, s) }, func(n int) { done = n })
	if !slices.Equal(seen, []string{"a", "b"}) || done != 2 {
		t.Errorf("seen %v, done %d", seen, done)
	}
	seen = nil
	Process([]string{"c"}, func(s string) { seen = append(seen, s) }, nil)
	if !slices.Equal(seen, []string{"c"}) {
		t.Errorf("with a nil onDone, seen %v", seen)
	}
}
