package lab

import (
	"errors"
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
	return 0, errors.New("not implemented")
}

// SplitEvenly splits totalCents into n shares that add up exactly.
func SplitEvenly(totalCents int64, n int) ([]int64, error) {
	return nil, errors.New("not implemented")
}

// SetFlag returns flags with f set.
func SetFlag(flags, f uint8) uint8 { return flags }

// ClearFlag returns flags with f cleared.
func ClearFlag(flags, f uint8) uint8 { return flags }

// HasFlag reports whether f is set in flags.
func HasFlag(flags, f uint8) bool { return false }

// SecondsToDuration converts seconds to a Duration rounded to the millisecond.
func SecondsToDuration(seconds float64) time.Duration {
	return 0
}
