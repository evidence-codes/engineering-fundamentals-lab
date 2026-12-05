package lab

import "testing"

func TestRecordAccumulates(t *testing.T) {
	requestCount = 0
	if got := Record(2); got != 2 {
		t.Fatalf("Record(2) = %d, want 2", got)
	}
	if got := Record(3); got != 5 {
		t.Fatalf("Record(3) after Record(2) = %d, want 5", got)
	}
}

func TestAverage(t *testing.T) {
	got, err := Average([]int{2, 4, 9})
	if err != nil || got != 5 {
		t.Errorf("Average([2 4 9]) = %v, %v; want 5, nil", got, err)
	}
	if _, err := Average(nil); err == nil {
		t.Error("Average(nil) should return an error")
	}
}

func TestLoadLimitUsesTheSetting(t *testing.T) {
	got, err := LoadLimit("25")
	if err != nil || got != 25 {
		t.Errorf("LoadLimit(\"25\") = %d, %v; want 25, nil", got, err)
	}
}

func TestLoadLimitDefaultsAndValidates(t *testing.T) {
	if got, err := LoadLimit(""); err != nil || got != 10 {
		t.Errorf("LoadLimit(\"\") = %d, %v; want 10, nil", got, err)
	}
	for _, bad := range []string{"0", "-3", "ten"} {
		if _, err := LoadLimit(bad); err == nil {
			t.Errorf("LoadLimit(%q) should return an error", bad)
		}
	}
}
