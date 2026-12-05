package lab

import (
	"strings"
	"testing"
)

func TestLoadsValidPrices(t *testing.T) {
	prices, err := LoadPrices([]string{"pen=250", " pad = 1299 "})
	if err != nil || len(prices) != 2 || prices["pen"] != 250 || prices["pad"] != 1299 {
		t.Fatalf("got %v, %v", prices, err)
	}
}

func TestMalformedLineIsReportedWithLineNumber(t *testing.T) {
	prices, err := LoadPrices([]string{"pen=250", "broken", "pad=99"})
	if err == nil || prices != nil {
		t.Fatalf("got %v, %v; want nil map and an error", prices, err)
	}
	if !strings.Contains(err.Error(), "line 2") {
		t.Fatalf("error %q should mention line 2", err)
	}
}

func TestNonIntegerAndNegativePricesAreRejected(t *testing.T) {
	for _, lines := range [][]string{{"pen=x"}, {"pen="}, {"pen=-5"}} {
		prices, err := LoadPrices(lines)
		if err == nil || prices != nil {
			t.Errorf("%v: got %v, %v; want an error", lines, prices, err)
		} else if !strings.Contains(err.Error(), "line 1") {
			t.Errorf("%v: error %q should mention line 1", lines, err)
		}
	}
}

func TestAverageOfEmptyMapIsAnError(t *testing.T) {
	if _, err := AveragePrice(map[string]int{}); err == nil {
		t.Fatal("expected an error for an empty map")
	}
	avg, err := AveragePrice(map[string]int{"a": 100, "b": 200})
	if err != nil || avg != 150 {
		t.Fatalf("got %v, %v; want 150, nil", avg, err)
	}
}
