package main

import (
	"bytes"
	"testing"
)

const wantUsage = "usage: tool <greet NAME | repeat N WORD>\n"

func call(args ...string) (string, string, int) {
	var out, errOut bytes.Buffer
	code := run(args, &out, &errOut)
	return out.String(), errOut.String(), code
}

func TestNoArgumentsPrintsUsage(t *testing.T) {
	out, errOut, code := call()
	if code != 2 || errOut != wantUsage || out != "" {
		t.Fatalf("got stdout=%q stderr=%q code=%d; want usage on stderr and code 2", out, errOut, code)
	}
}

func TestGreet(t *testing.T) {
	out, errOut, code := call("greet", "Ada")
	if code != 0 || out != "Hello, Ada!\n" || errOut != "" {
		t.Fatalf("got stdout=%q stderr=%q code=%d", out, errOut, code)
	}
}

func TestRepeat(t *testing.T) {
	out, _, code := call("repeat", "3", "go")
	if code != 0 || out != "go go go\n" {
		t.Fatalf("repeat 3 go: got %q code=%d", out, code)
	}
	out, _, code = call("repeat", "0", "go")
	if code != 0 || out != "\n" {
		t.Fatalf("repeat 0 go: got %q code=%d; want an empty line", out, code)
	}
}

func TestRepeatRejectsInvalidCounts(t *testing.T) {
	for _, n := range []string{"x", "-1", ""} {
		out, errOut, code := call("repeat", n, "go")
		want := "repeat: invalid count \"" + n + "\"\n"
		if code != 2 || errOut != want || out != "" {
			t.Errorf("repeat %q: got stdout=%q stderr=%q code=%d; want stderr %q code 2", n, out, errOut, code, want)
		}
	}
}

func TestWrongArgumentCountsPrintUsage(t *testing.T) {
	for _, args := range [][]string{{"greet"}, {"greet", "a", "b"}, {"repeat", "2"}} {
		_, errOut, code := call(args...)
		if code != 2 || errOut != wantUsage {
			t.Errorf("%v: got stderr=%q code=%d", args, errOut, code)
		}
	}
}

func TestUnknownCommand(t *testing.T) {
	out, errOut, code := call("fly")
	if code != 2 || errOut != "unknown command \"fly\"\n" || out != "" {
		t.Fatalf("got stdout=%q stderr=%q code=%d", out, errOut, code)
	}
}
