package lab

import "fmt"

// CalculateTotal returns price multiplied by quantity, or an error for invalid input.
func CalculateTotal(price float64, quantity int) (float64, error) {
	if price < 0 {
		return 0, fmt.Errorf("invalid price %v: must not be negative", price)
	}
	if quantity <= 0 {
		return 0, fmt.Errorf("invalid quantity %d: must be at least 1", quantity)
	}
	return price * float64(quantity), nil
}
