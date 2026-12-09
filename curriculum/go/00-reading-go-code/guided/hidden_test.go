package lab

import "testing"

func TestGreetingUsesTrimmedName(t *testing.T) {
	cases := map[string]string{"Ada": "Hello, Ada!", "  Grace ": "Hello, Grace!", "Alan Turing": "Hello, Alan Turing!"}
	for in, want := range cases {
		if got := Greeting(in); got != want {
			t.Errorf("Greeting(%q) = %q; want %q", in, got, want)
		}
	}
}

func TestGreetingBlankNameIsStranger(t *testing.T) {
	for _, in := range []string{"", "   ", "\t\n"} {
		if got := Greeting(in); got != "Hello, stranger!" {
			t.Errorf("Greeting(%q) = %q; want %q", in, got, "Hello, stranger!")
		}
	}
}

func TestPriceTagHasTwoDecimals(t *testing.T) {
	cases := []struct {
		name  string
		price float64
		want  string
	}{
		{"Tea", 3.5, "Tea: 3.50"},
		{"Cake", 12, "Cake: 12.00"},
		{"Water", 0, "Water: 0.00"},
		{"Jam", 2.456, "Jam: 2.46"},
	}
	for _, c := range cases {
		if got := PriceTag(c.name, c.price); got != c.want {
			t.Errorf("PriceTag(%q, %v) = %q; want %q", c.name, c.price, got, c.want)
		}
	}
}

func TestSumEvenAddsOnlyEvenNumbers(t *testing.T) {
	if got := SumEven([]int{1, 2, 3, 4, 5, 6}); got != 12 {
		t.Errorf("SumEven([1 2 3 4 5 6]) = %d; want 12", got)
	}
}

func TestSumEvenCountsNegativeEvens(t *testing.T) {
	if got := SumEven([]int{1, 2, -4, 5, -3}); got != -2 {
		t.Errorf("SumEven([1 2 -4 5 -3]) = %d; want -2 (−4 is even, −3 is odd)", got)
	}
}

func TestSumEvenEmptyAndAllOdd(t *testing.T) {
	if got := SumEven(nil); got != 0 {
		t.Errorf("SumEven(nil) = %d; want 0", got)
	}
	if got := SumEven([]int{1, 3, 7}); got != 0 {
		t.Errorf("SumEven([1 3 7]) = %d; want 0", got)
	}
}
