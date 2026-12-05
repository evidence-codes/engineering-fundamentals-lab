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
		fmt.Fprintln(stderr, "usage: sum N [N...]")
		return 2
	}
	total := 0
	for _, arg := range args {
		n, err := strconv.Atoi(arg)
		if err != nil {
			fmt.Fprintf(stderr, "sum: %q is not an integer\n", arg)
			return 2
		}
		total += n
	}
	fmt.Fprintln(stdout, total)
	return 0
}
