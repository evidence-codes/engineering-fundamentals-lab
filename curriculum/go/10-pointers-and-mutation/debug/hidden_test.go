package lab

import (
	"slices"
	"testing"
)

func TestDouble(t *testing.T) {
	n := 21
	Double(&n)
	if n != 42 {
		t.Errorf("n = %d, want 42", n)
	}
}

func TestDiscount(t *testing.T) {
	prices := map[string]int{"pen": 150, "book": 999}
	Discount(prices, "pen", 10)
	Discount(prices, "book", 50)
	Discount(prices, "lamp", 10)
	if prices["pen"] != 135 || prices["book"] != 500 {
		t.Errorf("prices = %v", prices)
	}
	if _, ok := prices["lamp"]; ok {
		t.Error("Discount must not add missing items")
	}
}

func TestPointersChangeTheSlice(t *testing.T) {
	values := []int{1, 2, 3}
	for _, p := range Pointers(values) {
		*p *= 10
	}
	if !slices.Equal(values, []int{10, 20, 30}) {
		t.Errorf("values = %v, want [10 20 30]", values)
	}
}

func TestBumpCreatesAndIncrements(t *testing.T) {
	counts := map[string]*int{}
	Bump(counts, "go")
	Bump(counts, "go")
	Bump(counts, "rust")
	if *counts["go"] != 2 || *counts["rust"] != 1 {
		t.Errorf("go=%d rust=%d", *counts["go"], *counts["rust"])
	}
}
