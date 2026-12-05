package lab

import (
	"strings"
	"testing"
)

func TestClassifyStatus(t *testing.T) {
	cases := map[int]string{100: "informational", 200: "success", 204: "success", 301: "redirect", 404: "client error", 499: "client error", 500: "server error", 599: "server error", 99: "unknown", 600: "unknown", -1: "unknown"}
	for code, want := range cases {
		if got := ClassifyStatus(code); got != want {
			t.Errorf("ClassifyStatus(%d) = %q, want %q", code, got, want)
		}
	}
}

func TestLookupDistinguishesMissingFromZero(t *testing.T) {
	prices := map[string]int{"pen": 120, "sticker": 0}
	if got, err := Lookup(prices, "pen"); err != nil || got != "pen: 120" {
		t.Errorf("Lookup(pen) = %q, %v", got, err)
	}
	if got, err := Lookup(prices, "sticker"); err != nil || got != "sticker: 0" {
		t.Errorf("Lookup(sticker) = %q, %v; a price of 0 is a real price", got, err)
	}
	_, err := Lookup(prices, "lamp")
	if err == nil || !strings.Contains(err.Error(), "lamp") {
		t.Errorf("Lookup(lamp) error = %v; want an error mentioning the item", err)
	}
}

func TestIsWeekend(t *testing.T) {
	cases := map[string]bool{"sat": true, "SUN": true, "mon": false, "Fri": false}
	for day, want := range cases {
		got, err := IsWeekend(day)
		if err != nil || got != want {
			t.Errorf("IsWeekend(%q) = %v, %v; want %v, nil", day, got, err, want)
		}
	}
	if _, err := IsWeekend("someday"); err == nil {
		t.Error("IsWeekend(\"someday\") should return an error")
	}
}

func TestFirstErrorSkipsCommentsAndStopsAtEnd(t *testing.T) {
	cases := []struct {
		lines []string
		index int
		found bool
	}{
		{[]string{"INFO start", "# ERROR in a comment", "ERROR disk full"}, 2, true},
		{[]string{"INFO", "END", "ERROR after end"}, -1, false},
		{[]string{"INFO", "WARN"}, -1, false},
		{nil, -1, false},
	}
	for _, c := range cases {
		index, found := FirstError(c.lines)
		if index != c.index || found != c.found {
			t.Errorf("FirstError(%q) = %d, %v; want %d, %v", c.lines, index, found, c.index, c.found)
		}
	}
}
