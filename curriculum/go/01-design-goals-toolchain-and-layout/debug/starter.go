package lab

import (
	"fmt"
	"os"
)

// Summary describes the stock level of a product.
func Summary(product string, count int) string {
	if count <= 0 {
		return fmt.Sprintf("%s: out of stock", product)
	}
	if count < 0 {
		return fmt.Sprintf("%s: invalid count %d", product, count)
	}
	return fmt.Sprintf("%s: %s in stock", product, count)
}
