package lab

import "testing"

func TestDescribe(t *testing.T) {
	cases := []struct {
		in   Item
		want string
	}{
		{Item{"Pen", 3, 105, false}, "Pen: 3 @ $1.05"},
		{Item{"Desk", 1, 25000, true}, "Desk: 1 @ $250.00"},
		{Item{}, "(unnamed): 0 @ $0.00"},
	}
	for _, c := range cases {
		if got := Describe(c.in); got != c.want {
			t.Errorf("Describe(%+v) = %q, want %q", c.in, got, c.want)
		}
	}
}

func TestTotalValueSkipsDiscontinued(t *testing.T) {
	items := []Item{
		{"Pen", 3, 105, false},
		{"Desk", 1, 25000, true},
		{"Lamp", 2, 1999, false},
	}
	if got := TotalValue(items); got != 315+3998 {
		t.Errorf("TotalValue = %d, want %d", got, 315+3998)
	}
	if got := TotalValue(nil); got != 0 {
		t.Errorf("TotalValue(nil) = %d, want 0", got)
	}
}

func TestTotalValueUses64BitArithmetic(t *testing.T) {
	items := []Item{{"Bulk", 3_000_000, 1_000_000, false}}
	if got := TotalValue(items); got != 3_000_000_000_000 {
		t.Errorf("TotalValue = %d, want 3000000000000", got)
	}
}

func TestCountByName(t *testing.T) {
	got := CountByName([]Item{{Name: "Pen"}, {Name: "Lamp"}, {Name: "Pen"}})
	if got["Pen"] != 2 || got["Lamp"] != 1 || len(got) != 2 {
		t.Errorf("CountByName = %v, want map[Lamp:1 Pen:2]", got)
	}
}

func TestCountByNameReturnsAWritableMap(t *testing.T) {
	got := CountByName(nil)
	if got == nil {
		t.Fatal("CountByName(nil) returned a nil map; callers cannot add to it")
	}
	got["extra"]++
	if got["extra"] != 1 {
		t.Error("the returned map should be writable")
	}
}

func TestRuneLength(t *testing.T) {
	cases := map[string]int{"": 0, "hello": 5, "héllo": 5, "日本語": 3}
	for in, want := range cases {
		if got := RuneLength(in); got != want {
			t.Errorf("RuneLength(%q) = %d, want %d", in, got, want)
		}
	}
}
