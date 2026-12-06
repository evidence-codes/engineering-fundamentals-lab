package lab

import (
	"slices"
	"testing"
)

func TestLastThree(t *testing.T) {
	cases := []struct {
		in   []int
		want [3]int
	}{
		{[]int{1, 2, 3, 4, 5}, [3]int{3, 4, 5}},
		{[]int{7, 8, 9}, [3]int{7, 8, 9}},
		{[]int{8, 9}, [3]int{0, 8, 9}},
		{nil, [3]int{}},
	}
	for _, c := range cases {
		if got := LastThree(c.in); got != c.want {
			t.Errorf("LastThree(%v) = %v, want %v", c.in, got, c.want)
		}
	}
}

func TestSameOrder(t *testing.T) {
	if !SameOrder([]string{"a", "b"}, []string{"a", "b"}) {
		t.Error("equal slices should match")
	}
	if SameOrder([]string{"a", "b"}, []string{"b", "a"}) || SameOrder([]string{"a"}, []string{"a", "b"}) {
		t.Error("different slices should not match")
	}
	if !SameOrder(nil, []string{}) {
		t.Error("nil and an empty slice hold the same (no) strings")
	}
}

func TestReversedLeavesTheInputAlone(t *testing.T) {
	values := []int{1, 2, 3}
	got := Reversed(values)
	if !slices.Equal(got, []int{3, 2, 1}) {
		t.Errorf("Reversed = %v", got)
	}
	if !slices.Equal(values, []int{1, 2, 3}) {
		t.Errorf("Reversed changed its input to %v", values)
	}
}

func TestInner(t *testing.T) {
	if got := Inner([]int{1, 2, 3, 4}); !slices.Equal(got, []int{2, 3}) {
		t.Errorf("Inner([1 2 3 4]) = %v", got)
	}
	for _, in := range [][]int{{1, 2}, {1}, nil} {
		if got := Inner(in); len(got) != 0 {
			t.Errorf("Inner(%v) = %v, want empty", in, got)
		}
	}
}
