package lab

import (
	"errors"
	"fmt"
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
	for i, line := range lines {
		name, value, err := parsePair(line)
		if err != nil {
			return nil, fmt.Errorf("line %d: %v", i+1, err)
		}
		price, err := strconv.Atoi(value)
		if err != nil {
			return nil, fmt.Errorf("line %d: price %q is not an integer", i+1, value)
		}
		if price < 0 {
			return nil, fmt.Errorf("line %d: price %d is negative", i+1, price)
		}
		prices[name] = price
	}
	return prices, nil
}

// AveragePrice returns the mean price in cents.
func AveragePrice(prices map[string]int) (float64, error) {
	if len(prices) == 0 {
		return 0, errors.New("average of no prices is undefined")
	}
	total := 0
	for _, p := range prices {
		total += p
	}
	return float64(total) / float64(len(prices)), nil
}
