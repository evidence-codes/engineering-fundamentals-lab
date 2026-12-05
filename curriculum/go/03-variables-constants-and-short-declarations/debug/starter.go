package lab

import (
	"errors"
	"fmt"
	"strconv"
)

const defaultLimit = 10

requestCount := 0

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
		sum := sum + v
	}
	return float64(sum) / float64(len(values)), nil
}

// LoadLimit reads a positive limit, defaulting to defaultLimit.
func LoadLimit(raw string) (int, error) {
	limit := defaultLimit
	if raw != "" {
		limit, err := strconv.Atoi(raw)
		if err != nil || limit < 1 {
			return 0, fmt.Errorf("invalid limit %q", raw)
		}
	}
	return limit, nil
}
