package lab

import (
	"slices"
	"testing"
)

func TestTotal(t *testing.T) {
	prices := map[string]int64{"pen": 150, "lamp": 2000}
	quantities := map[string]int{"pen": 2, "lamp": 1, "mystery": 4}
	if got := Total(prices, quantities); got != 2300 {
		t.Errorf("Total = %d, want 2300 (products without a price count as 0)", got)
	}
}

func TestIndex(t *testing.T) {
	got := Index([]string{"a", "b", "a"})
	if !slices.Equal(got["a"], []int{0, 2}) || !slices.Equal(got["b"], []int{1}) || len(got) != 2 {
		t.Errorf("Index = %v, want map[a:[0 2] b:[1]]", got)
	}
	if empty := Index(nil); empty == nil {
		t.Error("Index(nil) should return an empty, non-nil map")
	}
}

func TestInitial(t *testing.T) {
	cases := map[string]string{"ada": "A", "Émile": "É", "ñandú": "Ñ", "": ""}
	for in, want := range cases {
		if got := Initial(in); got != want {
			t.Errorf("Initial(%q) = %q, want %q", in, got, want)
		}
	}
}
