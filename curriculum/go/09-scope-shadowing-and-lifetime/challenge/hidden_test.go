package lab

import (
	"errors"
	"maps"
	"slices"
	"strconv"
	"strings"
	"testing"
)

func TestParseOrder(t *testing.T) {
	item, cents, err := ParseOrder(" pen : 2 : 150 ")
	if err != nil || item != "pen" || cents != 300 {
		t.Errorf("ParseOrder(pen:2:150) = %q, %d, %v", item, cents, err)
	}
	if _, cents, err := ParseOrder("free:3:0"); err != nil || cents != 0 {
		t.Errorf("ParseOrder(free:3:0) = %d, %v", cents, err)
	}
}

func TestParseOrderErrors(t *testing.T) {
	cases := map[string]string{
		"pen:2":        "",
		"pen:2:3:4":    "",
		" :2:150":      "item",
		"pen:two:150":  "quantity",
		"pen:-1:150":   "quantity",
		"pen:2:cheap":  "price",
		"pen:2:-5":     "price",
	}
	for line, field := range cases {
		_, _, err := ParseOrder(line)
		if err == nil {
			t.Errorf("ParseOrder(%q) returned no error", line)
			continue
		}
		if field != "" && !strings.Contains(err.Error(), field) {
			t.Errorf("ParseOrder(%q) error %q should mention %s", line, err, field)
		}
	}
	_, _, err := ParseOrder("pen:two:150")
	var numErr *strconv.NumError
	if !errors.As(err, &numErr) {
		t.Errorf("the quantity error should wrap the strconv error with %%w, got %v", err)
	}
}

func TestTotal(t *testing.T) {
	total, err := Total([]string{"pen:2:150", "", "  ", "book:1:1200"})
	if err != nil || total != 1500 {
		t.Errorf("Total = %d, %v; want 1500, nil", total, err)
	}
	_, err = Total([]string{"pen:2:150", "", "bad:x:1", "book:1:1200"})
	if err == nil || !strings.Contains(err.Error(), "line 3") {
		t.Fatalf("Total error = %v; want an error mentioning line 3", err)
	}
	var numErr *strconv.NumError
	if !errors.As(err, &numErr) {
		t.Errorf("Total should keep the original error wrapped, got %v", err)
	}
	if total, err := Total(nil); err != nil || total != 0 {
		t.Errorf("Total(nil) = %d, %v", total, err)
	}
}

func TestUniqueCallsAreIndependent(t *testing.T) {
	if got := Unique([]string{"a", "b", "a", "c", "b"}); !slices.Equal(got, []string{"a", "b", "c"}) {
		t.Errorf("Unique = %v", got)
	}
	if got := Unique([]string{"b", "a"}); !slices.Equal(got, []string{"b", "a"}) {
		t.Errorf("second call Unique([b a]) = %v; earlier calls must not affect it", got)
	}
}

func TestTallyReturnsACopy(t *testing.T) {
	add, counts := Tally()
	for _, w := range []string{"go", "rust", "go"} {
		add(w)
	}
	snapshot := counts()
	if !maps.Equal(snapshot, map[string]int{"go": 2, "rust": 1}) {
		t.Fatalf("counts() = %v", snapshot)
	}
	delete(snapshot, "go")
	snapshot["ts"] = 99
	add("rust")
	if got := counts(); !maps.Equal(got, map[string]int{"go": 2, "rust": 2}) {
		t.Errorf("after changing the returned map, counts() = %v; the tally must not change", got)
	}
	other, otherCounts := Tally()
	other("x")
	if len(otherCounts()) != 1 {
		t.Errorf("separate tallies must not share counts")
	}
}
