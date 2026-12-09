package lab

import "testing"

func TestShout(t *testing.T) {
	if got := Shout("hi"); got != "HI!" {
		t.Errorf(`Shout("hi") = %q; want "HI!"`, got)
	}
	if got := Shout(""); got != "!" {
		t.Errorf(`Shout("") = %q; want "!"`, got)
	}
}

func TestTotal(t *testing.T) {
	if got := Total([]float64{1.5, 2.25}); got != 3.75 {
		t.Errorf("Total([1.5 2.25]) = %v; want 3.75", got)
	}
	if got := Total(nil); got != 0 {
		t.Errorf("Total(nil) = %v; want 0", got)
	}
}

func TestAverageUsesTheScoresNotTheirPositions(t *testing.T) {
	if got := Average([]int{4, 6}); got != 5 {
		t.Errorf("Average([4 6]) = %v; want 5 (are you adding the scores, or their indexes 0 and 1?)", got)
	}
}

func TestAverageKeepsTheFraction(t *testing.T) {
	if got := Average([]int{1, 2}); got != 1.5 {
		t.Errorf("Average([1 2]) = %v; want 1.5 (does the division happen on ints before converting?)", got)
	}
	if got := Average([]int{10, 20, 25}); got < 18.333 || got > 18.334 {
		t.Errorf("Average([10 20 25]) = %v; want about 18.333", got)
	}
}

func TestAverageOfNothingIsZero(t *testing.T) {
	if got := Average(nil); got != 0 {
		t.Errorf("Average(nil) = %v; want 0", got)
	}
}
