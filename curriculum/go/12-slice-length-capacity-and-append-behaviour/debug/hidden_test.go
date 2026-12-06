package lab

import (
	"slices"
	"testing"
)

func TestDoubled(t *testing.T) {
	if got := Doubled([]int{1, 2, 3}); !slices.Equal(got, []int{2, 4, 6}) {
		t.Errorf("Doubled([1 2 3]) = %v, want [2 4 6]", got)
	}
	if got := Doubled(nil); len(got) != 0 {
		t.Errorf("Doubled(nil) = %v, want empty", got)
	}
}

func TestConcat(t *testing.T) {
	if got := Concat([]int{1}, []int{2, 3}); !slices.Equal(got, []int{1, 2, 3}) {
		t.Errorf("Concat = %v", got)
	}
}

func TestPathsAreIndependent(t *testing.T) {
	prefix := make([]string, 1, 8)
	prefix[0] = "api"
	got := Paths(prefix, []string{"users", "orders", "items"})
	want := [][]string{{"api", "users"}, {"api", "orders"}, {"api", "items"}}
	if !slices.EqualFunc(got, want, slices.Equal) {
		t.Errorf("Paths = %q, want %q", got, want)
	}
}

func TestTrack(t *testing.T) {
	log := Track(nil, 3, -1, 0, 5)
	log = Track(log, 7)
	if !slices.Equal(log, []int{3, 5, 7}) {
		t.Errorf("log = %v, want [3 5 7]", log)
	}
}
