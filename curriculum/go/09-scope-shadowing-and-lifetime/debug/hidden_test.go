package lab

import (
	"slices"
	"testing"
)

func TestPort(t *testing.T) {
	if port, err := Port(map[string]string{}); port != 8080 || err != nil {
		t.Errorf("missing PORT: %d, %v; want 8080, nil", port, err)
	}
	if port, err := Port(map[string]string{"PORT": "9000"}); port != 9000 || err != nil {
		t.Errorf("PORT=9000: %d, %v; want 9000, nil", port, err)
	}
	for _, bad := range []string{"http", "0", "70000", ""} {
		if _, err := Port(map[string]string{"PORT": bad}); err == nil {
			t.Errorf("PORT=%q should be an error", bad)
		}
	}
}

func TestUniqueIsIndependentBetweenCalls(t *testing.T) {
	if got := Unique([]string{"a", "b", "a"}); !slices.Equal(got, []string{"a", "b"}) {
		t.Errorf("Unique([a b a]) = %v", got)
	}
	if got := Unique([]string{"b", "c"}); !slices.Equal(got, []string{"b", "c"}) {
		t.Errorf("a second call Unique([b c]) = %v; want [b c]", got)
	}
}

func TestCleanAll(t *testing.T) {
	if got := CleanAll([]string{" a ", "b\t", ""}); !slices.Equal(got, []string{"a", "b", ""}) {
		t.Errorf("CleanAll = %q", got)
	}
}

func TestIndexOf(t *testing.T) {
	words := []string{"go", "rust", "ts", "rust"}
	if got := IndexOf(words, "rust"); got != 1 {
		t.Errorf("IndexOf(rust) = %d, want 1", got)
	}
	if got := IndexOf(words, "zig"); got != -1 {
		t.Errorf("IndexOf(zig) = %d, want -1", got)
	}
}
