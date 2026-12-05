package lab

import (
	"slices"
	"testing"
	"time"
)

func TestPercentRounds(t *testing.T) {
	cases := []struct{ part, total, want int }{{50, 200, 25}, {1, 3, 33}, {2, 3, 67}, {1, 8, 13}, {0, 5, 0}, {5, 4, 125}}
	for _, c := range cases {
		got, err := Percent(c.part, c.total)
		if err != nil || got != c.want {
			t.Errorf("Percent(%d, %d) = %d, %v; want %d, nil", c.part, c.total, got, err, c.want)
		}
	}
	if _, err := Percent(1, 0); err == nil {
		t.Error("Percent(1, 0) should return an error")
	}
}

func TestSplitEvenlyAddsUpExactly(t *testing.T) {
	cases := []struct {
		total int64
		n     int
		want  []int64
	}{
		{1000, 3, []int64{334, 333, 333}},
		{1001, 4, []int64{251, 250, 250, 250}},
		{5, 5, []int64{1, 1, 1, 1, 1}},
		{2, 3, []int64{1, 1, 0}},
	}
	for _, c := range cases {
		got, err := SplitEvenly(c.total, c.n)
		if err != nil || !slices.Equal(got, c.want) {
			t.Errorf("SplitEvenly(%d, %d) = %v, %v; want %v", c.total, c.n, got, err, c.want)
		}
	}
}

func TestSplitEvenlyRejectsBadCounts(t *testing.T) {
	for _, n := range []int{0, -2} {
		if _, err := SplitEvenly(100, n); err == nil {
			t.Errorf("SplitEvenly(100, %d) should return an error", n)
		}
	}
}

func TestFlags(t *testing.T) {
	var perms uint8
	perms = SetFlag(perms, FlagRead)
	perms = SetFlag(perms, FlagAdmin)
	if !HasFlag(perms, FlagRead) || HasFlag(perms, FlagWrite) || !HasFlag(perms, FlagAdmin) {
		t.Fatalf("after setting read and admin, flags = %03b", perms)
	}
	perms = ClearFlag(perms, FlagAdmin)
	if perms != FlagRead {
		t.Errorf("after clearing admin, flags = %03b, want %03b", perms, FlagRead)
	}
	if ClearFlag(FlagRead, FlagWrite) != FlagRead {
		t.Error("clearing an unset flag should change nothing")
	}
}

func TestSecondsToDuration(t *testing.T) {
	cases := map[float64]time.Duration{1.5: 1500 * time.Millisecond, 2: 2 * time.Second, 0.0004: 0, 0.0016: 2 * time.Millisecond}
	for in, want := range cases {
		if got := SecondsToDuration(in); got != want {
			t.Errorf("SecondsToDuration(%v) = %v, want %v", in, got, want)
		}
	}
}
