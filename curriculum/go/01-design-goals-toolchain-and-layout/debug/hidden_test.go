package lab

import "testing"

func TestSummaryInStock(t *testing.T) {
	if got := Summary("widgets", 3); got != "widgets: 3 in stock" {
		t.Fatalf("Summary(widgets, 3) = %q", got)
	}
}

func TestSummaryOutOfStock(t *testing.T) {
	if got := Summary("widgets", 0); got != "widgets: out of stock" {
		t.Fatalf("Summary(widgets, 0) = %q", got)
	}
}

func TestSummaryInvalidCount(t *testing.T) {
	if got := Summary("widgets", -2); got != "widgets: invalid count -2" {
		t.Fatalf("Summary(widgets, -2) = %q, want \"widgets: invalid count -2\"", got)
	}
}
