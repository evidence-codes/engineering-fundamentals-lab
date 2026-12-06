package lab

import (
	"slices"
	"testing"
)

func TestSquaresAllocatesOnce(t *testing.T) {
	got := Squares(5)
	if !slices.Equal(got, []int{0, 1, 4, 9, 16}) {
		t.Fatalf("Squares(5) = %v", got)
	}
	if cap(got) != 5 {
		t.Errorf("cap(Squares(5)) = %d, want exactly 5: allocate the right size up front", cap(got))
	}
	if got := Squares(0); got == nil || len(got) != 0 {
		t.Errorf("Squares(0) = %#v, want an empty non-nil slice", got)
	}
	if got := Squares(-2); got == nil || len(got) != 0 {
		t.Errorf("Squares(-2) = %#v, want an empty non-nil slice", got)
	}
	if allocs := testing.AllocsPerRun(20, func() { _ = Squares(1000) }); allocs > 1 {
		t.Errorf("Squares(1000) made %.0f allocations, want 1", allocs)
	}
}

func TestFilterWorksInPlace(t *testing.T) {
	values := []int{1, 2, 3, 4, 5, 6}
	even := func(v int) bool { return v%2 == 0 }
	got := Filter(values, even)
	if !slices.Equal(got, []int{2, 4, 6}) {
		t.Fatalf("Filter = %v", got)
	}
	if &got[0] != &values[0] {
		t.Error("Filter should reuse values' backing array")
	}
	if got := Filter([]int{1, 3}, even); len(got) != 0 {
		t.Errorf("Filter with no matches = %v", got)
	}
	data := make([]int, 1000)
	if allocs := testing.AllocsPerRun(20, func() { _ = Filter(data, even) }); allocs != 0 {
		t.Errorf("Filter made %.0f allocations, want 0", allocs)
	}
}

func TestExtendNeverSharesSpareCapacity(t *testing.T) {
	base := make([]int, 2, 10)
	base[0], base[1] = 7, 8
	a := Extend(base, 1)
	b := Extend(base, 2, 3)
	if !slices.Equal(a, []int{7, 8, 1}) || !slices.Equal(b, []int{7, 8, 2, 3}) {
		t.Fatalf("a = %v, b = %v; want [7 8 1] and [7 8 2 3]", a, b)
	}
	if full := base[:3]; full[2] != 0 {
		t.Errorf("Extend wrote %d into base's spare capacity", full[2])
	}
	if got := Extend(nil); len(got) != 0 {
		t.Errorf("Extend(nil) = %v", got)
	}
}

func TestInsertClampsTheIndex(t *testing.T) {
	cases := []struct {
		i    int
		want []string
	}{
		{0, []string{"x", "a", "b", "c"}},
		{1, []string{"a", "x", "b", "c"}},
		{3, []string{"a", "b", "c", "x"}},
		{9, []string{"a", "b", "c", "x"}},
		{-4, []string{"x", "a", "b", "c"}},
	}
	for _, c := range cases {
		if got := Insert([]string{"a", "b", "c"}, c.i, "x"); !slices.Equal(got, c.want) {
			t.Errorf("Insert([a b c], %d, x) = %q, want %q", c.i, got, c.want)
		}
	}
	if got := Insert(nil, 0, "only"); !slices.Equal(got, []string{"only"}) {
		t.Errorf("Insert(nil, 0, only) = %q", got)
	}
}
