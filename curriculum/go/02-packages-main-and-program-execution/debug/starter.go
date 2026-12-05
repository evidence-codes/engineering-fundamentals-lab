package main

import (
	"fmt"
	"io"
	"os"
	"strconv"
)

func main() {
	os.Exit(run(os.Args[1:], os.Stdout, os.Stderr))
}

func run(args []string, stdout, stderr io.Writer) int {
	if len(args) == 0 {
		fmt.Println("usage: sum N [N...]")
		return 0
	}
	total := 0
	for _, arg := range os.Args[1:] {
		n, err := strconv.Atoi(arg)
		if err != nil {
			fmt.Printf("sum: %q is not an integer\n", arg)
			os.Exit(2)
		}
		total += n
	}
	fmt.Println(total)
	return 0
}
