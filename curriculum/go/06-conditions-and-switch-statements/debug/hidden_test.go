package lab

import "testing"

func TestHasItems(t *testing.T) {
	if !HasItems(3) || HasItems(0) || HasItems(-1) {
		t.Error("HasItems should be true only for counts above zero")
	}
}

func TestCached(t *testing.T) {
	cache := map[string]string{"a": "apple", "e": ""}
	if got := Cached(cache, "a"); got != "apple" {
		t.Errorf("Cached(a) = %q, want apple", got)
	}
	if got := Cached(cache, "e"); got != "" {
		t.Errorf("Cached(e) = %q, want the cached empty string", got)
	}
	if got := Cached(cache, "z"); got != "miss" {
		t.Errorf("Cached(z) = %q, want miss", got)
	}
}

func TestIsWeekend(t *testing.T) {
	cases := map[string]bool{"sat": true, "sun": true, "mon": false}
	for day, want := range cases {
		if got := IsWeekend(day); got != want {
			t.Errorf("IsWeekend(%q) = %v, want %v", day, got, want)
		}
	}
}

func TestCountUntilEnd(t *testing.T) {
	cases := []struct {
		lines []string
		want  int
	}{
		{[]string{"a", "END", "b"}, 1},
		{[]string{"a", "b"}, 2},
		{[]string{"END"}, 0},
	}
	for _, c := range cases {
		if got := CountUntilEnd(c.lines); got != c.want {
			t.Errorf("CountUntilEnd(%q) = %d, want %d", c.lines, got, c.want)
		}
	}
}
