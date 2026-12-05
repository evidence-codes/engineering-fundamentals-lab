package lab

import (
	"errors"
	"fmt"
	"strconv"
)

const defaultLimit = 10

var requestCount int

// Record adds n to the request counter and returns the new total.
func Record(n int) int {
	requestCount += n
	return requestCount
}

// Average returns the mean of values.
func Average(values []int) (float64, error) {
	if len(values) == 0 {
		return 0, errors.New("no values")
	}
	sum := 0
	for _, v := range values {
		sum += v
	}
	return float64(sum) / float64(len(values)), nil
}

// LoadLimit reads a positive limit, defaulting to defaultLimit.
func LoadLimit(raw string) (int, error) {
	limit := defaultLimit
	if raw != "" {
		parsed, err := strconv.Atoi(raw)
		if err != nil || parsed < 1 {
			return 0, fmt.Errorf("invalid limit %q", raw)
		}
		limit = parsed
	}
	return limit, nil
}
