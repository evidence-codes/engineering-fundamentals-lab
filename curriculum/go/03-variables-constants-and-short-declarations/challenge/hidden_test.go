package lab

import (
	"strings"
	"testing"
)

func TestLevelsAreOrderedFromZero(t *testing.T) {
	if Debug != 0 || Info != 1 || Warn != 2 || Error != 3 {
		t.Fatalf("want Debug=0, Info=1, Warn=2, Error=3; got %d %d %d %d", Debug, Info, Warn, Error)
	}
}

func TestParseLevelAcceptsNamesInAnyCase(t *testing.T) {
	cases := map[string]Level{"debug": Debug, "INFO": Info, "  Warn ": Warn, "error": Error}
	for in, want := range cases {
		got, err := ParseLevel(in)
		if err != nil || got != want {
			t.Errorf("ParseLevel(%q) = %d, %v; want %d, nil", in, got, err, want)
		}
	}
}

func TestParseLevelRejectsUnknownNames(t *testing.T) {
	for _, in := range []string{"", "warning", "fatal"} {
		_, err := ParseLevel(in)
		if err == nil {
			t.Errorf("ParseLevel(%q) should return an error", in)
			continue
		}
		if in != "" && !strings.Contains(err.Error(), in) {
			t.Errorf("error for %q should mention the input, got %q", in, err)
		}
	}
}

func TestLevelNameRoundTrips(t *testing.T) {
	for _, l := range []Level{Debug, Info, Warn, Error} {
		parsed, err := ParseLevel(LevelName(l))
		if err != nil || parsed != l {
			t.Errorf("ParseLevel(LevelName(%d)) = %d, %v", l, parsed, err)
		}
	}
	if got := LevelName(Level(7)); got != "unknown" {
		t.Errorf("LevelName(7) = %q, want \"unknown\"", got)
	}
}

func TestCountAtLeast(t *testing.T) {
	levels := []Level{Debug, Error, Info, Warn, Error}
	if got := CountAtLeast(levels, Warn); got != 3 {
		t.Errorf("CountAtLeast(..., Warn) = %d, want 3", got)
	}
	if got := CountAtLeast(levels, Debug); got != 5 {
		t.Errorf("CountAtLeast(..., Debug) = %d, want 5", got)
	}
	if got := CountAtLeast(nil, Info); got != 0 {
		t.Errorf("CountAtLeast(nil, Info) = %d, want 0", got)
	}
}
