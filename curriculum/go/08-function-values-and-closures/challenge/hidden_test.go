package lab

import (
	"slices"
	"strings"
	"testing"
)

func TestCounterRemembersAndResets(t *testing.T) {
	next, reset := Counter()
	got := []int{next(), next(), next()}
	if !slices.Equal(got, []int{1, 2, 3}) {
		t.Fatalf("next() three times = %v, want [1 2 3]", got)
	}
	reset()
	if got := next(); got != 1 {
		t.Errorf("after reset, next() = %d, want 1", got)
	}
	other, _ := Counter()
	if got := other(); got != 1 {
		t.Errorf("a second counter started at %d; counters must be independent", got)
	}
	if got := next(); got != 2 {
		t.Errorf("the first counter = %d, want 2", got)
	}
}

func TestMemoizeCallsEachInputOnce(t *testing.T) {
	square := func(n int) int { return n * n }
	cached, calls := Memoize(square)
	for _, n := range []int{2, 3, 2, 2, 3} {
		if got := cached(n); got != n*n {
			t.Fatalf("cached(%d) = %d", n, got)
		}
	}
	if got := calls(); got != 2 {
		t.Errorf("f ran %d times, want 2", got)
	}
}

func TestMemoizeCachesZeroResults(t *testing.T) {
	runs := 0
	zero := func(int) int { runs++; return 0 }
	cached, calls := Memoize(zero)
	cached(5)
	cached(5)
	if calls() != 1 || runs != 1 {
		t.Errorf("a result of 0 must be cached too: f ran %d times (calls() = %d)", runs, calls())
	}
}

func TestCompose(t *testing.T) {
	shout := Compose(strings.TrimSpace, strings.ToUpper, func(s string) string { return s + "!" })
	if got := shout("  hi there "); got != "HI THERE!" {
		t.Errorf("Compose(...)(\"  hi there \") = %q", got)
	}
	order := Compose(func(s string) string { return s + "a" }, func(s string) string { return s + "b" })
	if got := order(""); got != "ab" {
		t.Errorf("functions must run left to right: got %q, want \"ab\"", got)
	}
	if got := Compose()("same"); got != "same" {
		t.Errorf("Compose() = %q, want the input unchanged", got)
	}
}

func TestFilter(t *testing.T) {
	even := func(n int) bool { return n%2 == 0 }
	if got := Filter([]int{1, 2, 3, 4, 6}, even); !slices.Equal(got, []int{2, 4, 6}) {
		t.Errorf("Filter(even) = %v", got)
	}
	if got := Filter([]int{5, 7}, nil); !slices.Equal(got, []int{5, 7}) {
		t.Errorf("Filter(nil predicate) = %v, want every value", got)
	}
	if got := Filter(nil, even); len(got) != 0 {
		t.Errorf("Filter(nil values) = %v", got)
	}
}
