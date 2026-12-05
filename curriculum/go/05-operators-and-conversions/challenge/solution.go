package lab

import (
	"errors"
	"fmt"
	"math"
	"time"
)

// Permission flags.
const (
	FlagRead uint8 = 1 << iota
	FlagWrite
	FlagAdmin
)

// Percent returns part as a rounded percentage of total.
func Percent(part, total int) (int, error) {
	if total == 0 {
		return 0, errors.New("total must not be zero")
	}
	return int(math.Round(float64(part) * 100 / float64(total))), nil
}

// SplitEvenly splits totalCents into n shares that add up exactly.
func SplitEvenly(totalCents int64, n int) ([]int64, error) {
	if n <= 0 {
		return nil, fmt.Errorf("cannot split among %d people", n)
	}
	count := int64(n)
	base, remainder := totalCents/count, totalCents%count
	shares := make([]int64, n)
	for i := range shares {
		shares[i] = base
		if int64(i) < remainder {
			shares[i]++
		}
	}
	return shares, nil
}

// SetFlag returns flags with f set.
func SetFlag(flags, f uint8) uint8 { return flags | f }

// ClearFlag returns flags with f cleared.
func ClearFlag(flags, f uint8) uint8 { return flags &^ f }

// HasFlag reports whether f is set in flags.
func HasFlag(flags, f uint8) bool { return flags&f != 0 }

// SecondsToDuration converts seconds to a Duration rounded to the millisecond.
func SecondsToDuration(seconds float64) time.Duration {
	return time.Duration(math.Round(seconds*1000)) * time.Millisecond
}
