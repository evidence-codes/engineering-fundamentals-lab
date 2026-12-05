package main

import (
	"bytes"
	"testing"
)

func TestSumPrintsTotalToStdout(t *testing.T) {
	var out, errOut bytes.Buffer
	code := run([]string{"1", "2", "39"}, &out, &errOut)
	if code != 0 || out.String() != "42\n" || errOut.Len() != 0 {
		t.Fatalf("got stdout=%q stderr=%q code=%d; want \"42\\n\", \"\", 0", out.String(), errOut.String(), code)
	}
}

func TestSumHandlesNegativeNumbers(t *testing.T) {
	var out, errOut bytes.Buffer
	if code := run([]string{"-5", "3"}, &out, &errOut); code != 0 || out.String() != "-2\n" {
		t.Fatalf("got stdout=%q code=%d", out.String(), code)
	}
}

func TestInvalidArgumentIsAUsageError(t *testing.T) {
	var out, errOut bytes.Buffer
	code := run([]string{"4", "four"}, &out, &errOut)
	if code != 2 || errOut.String() != "sum: \"four\" is not an integer\n" || out.Len() != 0 {
		t.Fatalf("got stdout=%q stderr=%q code=%d", out.String(), errOut.String(), code)
	}
}

func TestNoArgumentsPrintsUsage(t *testing.T) {
	var out, errOut bytes.Buffer
	code := run(nil, &out, &errOut)
	if code != 2 || errOut.String() != "usage: sum N [N...]\n" || out.Len() != 0 {
		t.Fatalf("got stdout=%q stderr=%q code=%d", out.String(), errOut.String(), code)
	}
}
