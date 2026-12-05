package lab

import (
	"slices"
	"testing"
)

func TestParsePairSplitsAndTrims(t *testing.T) {
	cases := []struct{ in, key, value string }{
		{"port=8080", "port", "8080"},
		{"  name =  Ada Lovelace ", "name", "Ada Lovelace"},
		{"query=a=b", "query", "a=b"},
		{"debug=", "debug", ""},
	}
	for _, c := range cases {
		k, v, err := ParsePair(c.in)
		if err != nil || k != c.key || v != c.value {
			t.Errorf("ParsePair(%q) = %q, %q, %v; want %q, %q, nil", c.in, k, v, err, c.key, c.value)
		}
	}
}

func TestParsePairRejectsMalformedInput(t *testing.T) {
	for _, in := range []string{"port", "", "=8080", "   =x"} {
		k, v, err := ParsePair(in)
		if err == nil {
			t.Errorf("ParsePair(%q): expected an error", in)
		}
		if k != "" || v != "" {
			t.Errorf("ParsePair(%q): on error return empty strings, got %q, %q", in, k, v)
		}
	}
}

func TestSplitBillDistributesRemainderToFirstPeople(t *testing.T) {
	got, err := SplitBill(1000, 3)
	if err != nil || !slices.Equal(got, []int{334, 333, 333}) {
		t.Fatalf("SplitBill(1000, 3) = %v, %v; want [334 333 333], nil", got, err)
	}
	got, _ = SplitBill(1001, 4)
	if !slices.Equal(got, []int{251, 250, 250, 250}) {
		t.Fatalf("SplitBill(1001, 4) = %v", got)
	}
}

func TestSplitBillNeverLosesACent(t *testing.T) {
	for total := 0; total <= 50; total++ {
		for people := 1; people <= 7; people++ {
			shares, err := SplitBill(total, people)
			if err != nil || len(shares) != people {
				t.Fatalf("SplitBill(%d, %d) = %v, %v", total, people, shares, err)
			}
			sum := 0
			for _, s := range shares {
				sum += s
			}
			if sum != total || slices.Max(shares)-slices.Min(shares) > 1 {
				t.Fatalf("SplitBill(%d, %d) = %v: shares must sum to the total and differ by at most 1", total, people, shares)
			}
		}
	}
}

func TestSplitBillRejectsInvalidInput(t *testing.T) {
	for _, c := range [][2]int{{100, 0}, {100, -1}, {-5, 2}} {
		shares, err := SplitBill(c[0], c[1])
		if err == nil || shares != nil {
			t.Errorf("SplitBill(%d, %d) = %v, %v; want nil slice and an error", c[0], c[1], shares, err)
		}
	}
}
