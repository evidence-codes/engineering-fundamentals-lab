package lab

import "time"

// Timeout converts whole seconds to a Duration.
func Timeout(seconds int) time.Duration {
	return seconds * time.Second
}

// Label formats a job id.
func Label(id int) string {
	return "job-" + string(id)
}

// AverageWait returns the average wait in milliseconds.
func AverageWait(totalMs int, jobs int) float64 {
	if jobs == 0 {
		return 0
	}
	return float64(totalMs / jobs)
}

// IsOdd reports whether n is odd.
func IsOdd(n int) bool {
	return n%2 == 1
}
