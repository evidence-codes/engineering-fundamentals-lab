package lab

import (
	"strconv"
	"strings"
	"testing"
)

func TestParseAgeValid(t *testing.T) {
	cases := map[string]int{"42": 42, " 7 ": 7, "0": 0, "150": 150, "\t18\n": 18}
	for in, want := range cases {
		got, err := ParseAge(in)
		if err != nil || got != want {
			t.Errorf("ParseAge(%q) = %d, %v; want %d, nil", in, got, err, want)
		}
	}
}

func TestParseAgeNotANumber(t *testing.T) {
	for _, in := range []string{"4x", "", "  ", "12.5", "twelve"} {
		got, err := ParseAge(in)
		if err == nil {
			t.Errorf("ParseAge(%q) returned no error; want one", in)
			continue
		}
		if got != 0 {
			t.Errorf("ParseAge(%q) returned %d with an error; want the zero value 0", in, got)
		}
		quoted := strconv.Quote(in)
		if !strings.Contains(err.Error(), quoted) {
			t.Errorf("ParseAge(%q) error = %q; want it to contain the original input in quotes, %s", in, err.Error(), quoted)
		}
	}
}

func TestParseAgeOutOfRange(t *testing.T) {
	for _, in := range []string{"-1", "151", "999"} {
		got, err := ParseAge(in)
		if err == nil || got != 0 {
			t.Errorf("ParseAge(%q) = %d, %v; want 0 and an error", in, got, err)
		}
	}
}

func TestInitials(t *testing.T) {
	cases := map[string]string{
		"ada lovelace":                     "AL",
		"  grace  brewster murray hopper ": "GBMH",
		"Linus":                            "L",
		"":                                 "",
		"   ":                              "",
	}
	for in, want := range cases {
		if got := Initials(in); got != want {
			t.Errorf("Initials(%q) = %q; want %q", in, got, want)
		}
	}
}

func TestMostCommonWordIgnoresCase(t *testing.T) {
	got, ok := MostCommonWord("Go go GO stop  stop\n")
	if !ok || got != "go" {
		t.Errorf(`MostCommonWord("Go go GO stop  stop\n") = %q, %v; want "go", true`, got, ok)
	}
}

func TestMostCommonWordTieGoesToFirstAppearance(t *testing.T) {
	// Run many times: a solution that picks the winner by ranging over the map
	// sees keys in a random order and only sometimes gets this right.
	for i := 0; i < 50; i++ {
		got, ok := MostCommonWord("b a a b c")
		if !ok || got != "b" {
			t.Fatalf(`MostCommonWord("b a a b c") = %q, %v; want "b", true (b and a tie; b appears first)`, got, ok)
		}
		got, ok = MostCommonWord("pear apple fig")
		if !ok || got != "pear" {
			t.Fatalf(`MostCommonWord("pear apple fig") = %q, %v; want "pear", true`, got, ok)
		}
	}
}

func TestMostCommonWordNoWords(t *testing.T) {
	for _, in := range []string{"", "  \t "} {
		got, ok := MostCommonWord(in)
		if ok || got != "" {
			t.Errorf("MostCommonWord(%q) = %q, %v; want \"\", false", in, got, ok)
		}
	}
}
