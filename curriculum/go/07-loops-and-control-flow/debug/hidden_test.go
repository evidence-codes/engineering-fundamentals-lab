package lab

import (
	"slices"
	"testing"
)

func TestTotal(t *testing.T) {
	if got := Total([]int{1, 2, 3, -4}); got != 2 {
		t.Errorf("Total = %d, want 2", got)
	}
	if got := Total(nil); got != 0 {
		t.Errorf("Total(nil) = %d, want 0", got)
	}
}

func TestDoubleAllChangesTheSlice(t *testing.T) {
	values := []int{1, -2, 0, 5}
	DoubleAll(values)
	if want := []int{2, -4, 0, 10}; !slices.Equal(values, want) {
		t.Errorf("after DoubleAll: %v, want %v", values, want)
	}
}

func TestCountCharCountsCharactersNotBytes(t *testing.T) {
	cases := []struct {
		s    string
		c    rune
		want int
	}{
		{"banana", 'a', 3},
		{"crème brûlée", 'é', 1},
		{"été", 'é', 2},
		{"日本日", '日', 2},
		{"", 'x', 0},
	}
	for _, c := range cases {
		if got := CountChar(c.s, c.c); got != c.want {
			t.Errorf("CountChar(%q, %q) = %d, want %d", c.s, c.c, got, c.want)
		}
	}
}

func TestPairSums(t *testing.T) {
	if got := PairSums([]int{1, 2, 3}); !slices.Equal(got, []int{3, 5}) {
		t.Errorf("PairSums([1 2 3]) = %v, want [3 5]", got)
	}
	if got := PairSums([]int{4}); len(got) != 0 {
		t.Errorf("PairSums([4]) = %v, want no sums", got)
	}
	if got := PairSums(nil); len(got) != 0 {
		t.Errorf("PairSums(nil) = %v, want no sums", got)
	}
}
