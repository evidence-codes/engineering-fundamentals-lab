package lab

import (
	"fmt"
	"strings"
)

// Level is a log severity.
type Level int

// TODO: define Debug, Info, Warn and Error with iota.

// ParseLevel converts a level name into a Level.
func ParseLevel(s string) (Level, error) {
	_ = strings.TrimSpace
	return 0, fmt.Errorf("not implemented")
}

// LevelName returns the lower-case name of a level.
func LevelName(l Level) string {
	return ""
}

// CountAtLeast counts entries at min or more severe.
func CountAtLeast(levels []Level, min Level) int {
	return 0
}
