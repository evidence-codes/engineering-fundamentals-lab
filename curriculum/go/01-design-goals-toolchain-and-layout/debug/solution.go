package lab

import "fmt"

// Summary describes the stock level of a product.
func Summary(product string, count int) string {
	if count < 0 {
		return fmt.Sprintf("%s: invalid count %d", product, count)
	}
	if count == 0 {
		return fmt.Sprintf("%s: out of stock", product)
	}
	return fmt.Sprintf("%s: %d in stock", product, count)
}
