package lab

import "testing"

func TestValidOrderReturnsTotal(t *testing.T) {
	got, err := CalculateTotal(12.5, 4)
	if err != nil || got != 50 {
		t.Fatalf("CalculateTotal(12.5, 4) = %v, %v; want 50, nil", got, err)
	}
}

func TestFreeItemIsValid(t *testing.T) {
	got, err := CalculateTotal(0, 3)
	if err != nil || got != 0 {
		t.Fatalf("CalculateTotal(0, 3) = %v, %v; want 0, nil", got, err)
	}
}

func TestNegativePriceIsRejected(t *testing.T) {
	got, err := CalculateTotal(-1, 2)
	if err == nil {
		t.Fatal("expected an error for a negative price")
	}
	if got != 0 {
		t.Errorf("on error, the total should be the zero value 0, got %v", got)
	}
}

func TestNonPositiveQuantityIsRejected(t *testing.T) {
	for _, q := range []int{0, -2} {
		got, err := CalculateTotal(10, q)
		if err == nil {
			t.Errorf("quantity %d: expected an error", q)
		}
		if got != 0 {
			t.Errorf("quantity %d: on error, the total should be 0, got %v", q, got)
		}
	}
}
