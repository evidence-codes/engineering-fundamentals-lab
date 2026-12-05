package lab

import (
	"errors"
	"strconv"
	"strings"
)

func parsePair(s string) (string, string, error) {
	k, v, found := strings.Cut(s, "=")
	if !found || strings.TrimSpace(k) == "" {
		return "", "", errors.New("parse " + strconv.Quote(s) + ": expected name=value")
	}
	return strings.TrimSpace(k), strings.TrimSpace(v), nil
}

// LoadPrices parses lines of the form "name=cents".
func LoadPrices(lines []string) (map[string]int, error) {
	prices := make(map[string]int)
	for _, line := range lines {
		name, value, err := parsePair(line)
		price, err := strconv.Atoi(value)
		if err != nil {
			return nil, nil
		}
		prices[name] = price
	}
	return prices, nil
}

// AveragePrice returns the mean price in cents.
func AveragePrice(prices map[string]int) (float64, error) {
	if len(prices) == 0 {
		return 0, nil
	}
	total := 0
	for _, p := range prices {
		total += p
	}
	return float64(total) / float64(len(prices)), nil
}
