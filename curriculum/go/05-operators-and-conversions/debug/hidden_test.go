package lab

import (
	"testing"
	"time"
)

func TestTimeout(t *testing.T) {
	if got := Timeout(3); got != 3*time.Second {
		t.Errorf("Timeout(3) = %v, want 3s", got)
	}
}

func TestLabel(t *testing.T) {
	if got := Label(42); got != "job-42" {
		t.Errorf("Label(42) = %q, want \"job-42\"", got)
	}
}

func TestAverageWait(t *testing.T) {
	if got := AverageWait(10, 4); got != 2.5 {
		t.Errorf("AverageWait(10, 4) = %v, want 2.5", got)
	}
	if got := AverageWait(5, 0); got != 0 {
		t.Errorf("AverageWait(5, 0) = %v, want 0", got)
	}
}

func TestIsOdd(t *testing.T) {
	cases := map[int]bool{3: true, 4: false, 0: false, -3: true, -4: false}
	for n, want := range cases {
		if got := IsOdd(n); got != want {
			t.Errorf("IsOdd(%d) = %v, want %v", n, got, want)
		}
	}
}
