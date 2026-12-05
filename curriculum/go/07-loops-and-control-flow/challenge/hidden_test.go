package lab

import (
	"fmt"
	"slices"
	"testing"
)

func TestRuneOffsets(t *testing.T) {
	cases := []struct {
		s    string
		r    rune
		want []int
	}{
		{"banana", 'a', []int{1, 3, 5}},
		{"naïve", 'v', []int{4}},
		{"crème brûlée", 'é', []int{12}},
		{"日本語", '語', []int{6}},
		{"abc", 'z', nil},
	}
	for _, c := range cases {
		if got := RuneOffsets(c.s, c.r); !slices.Equal(got, c.want) {
			t.Errorf("RuneOffsets(%q, %q) = %v, want %v", c.s, c.r, got, c.want)
		}
	}
}

func TestApplyDiscountChangesTheCallersSlice(t *testing.T) {
	prices := []int{1000, 999, 5, 0}
	ApplyDiscount(prices, 10)
	if want := []int{900, 900, 5, 0}; !slices.Equal(prices, want) {
		t.Errorf("after ApplyDiscount(10): %v, want %v", prices, want)
	}
	ApplyDiscount(prices, 100)
	if want := []int{0, 0, 0, 0}; !slices.Equal(prices, want) {
		t.Errorf("after ApplyDiscount(100): %v, want %v", prices, want)
	}
}

func TestSortedKeys(t *testing.T) {
	m := map[string]int{}
	var want []string
	for i := 0; i < 26; i++ {
		key := fmt.Sprintf("%c-key", 'a'+i)
		m[key] = i
		want = append(want, key)
	}
	for run := 0; run < 5; run++ {
		if got := SortedKeys(m); !slices.Equal(got, want) {
			t.Fatalf("SortedKeys returned %v; want the keys in ascending order", got)
		}
	}
	if got := SortedKeys(map[string]int{}); len(got) != 0 {
		t.Errorf("SortedKeys(empty) = %v", got)
	}
}

func TestFirstCleanRow(t *testing.T) {
	cases := []struct {
		rows [][]int
		want int
	}{
		{[][]int{{1, -2}, {3, 4}, {5}}, 1},
		{[][]int{{1, 2}}, 0},
		{[][]int{{-1}, {2, -3, 4}}, -1},
		{[][]int{{-1}, {}}, 1},
		{nil, -1},
	}
	for _, c := range cases {
		if got := FirstCleanRow(c.rows); got != c.want {
			t.Errorf("FirstCleanRow(%v) = %d, want %d", c.rows, got, c.want)
		}
	}
}
