package lab

import (
	"fmt"
	"strings"
)

// Level is a log severity.
type Level int

const (
	Debug Level = iota
	Info
	Warn
	Error
)

// ParseLevel converts a level name into a Level.
func ParseLevel(s string) (Level, error) {
	name := strings.ToLower(strings.TrimSpace(s))
	switch name {
	case "debug":
		return Debug, nil
	case "info":
		return Info, nil
	case "warn":
		return Warn, nil
	case "error":
		return Error, nil
	default:
		return 0, fmt.Errorf("unknown level %q", s)
	}
}

// LevelName returns the lower-case name of a level.
func LevelName(l Level) string {
	switch l {
	case Debug:
		return "debug"
	case Info:
		return "info"
	case Warn:
		return "warn"
	case Error:
		return "error"
	default:
		return "unknown"
	}
}

// CountAtLeast counts entries at min or more severe.
func CountAtLeast(levels []Level, min Level) int {
	count := 0
	for _, level := range levels {
		if level >= min {
			count++
		}
	}
	return count
}
