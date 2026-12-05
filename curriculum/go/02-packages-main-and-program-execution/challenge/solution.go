package main

import (
	"fmt"
	"io"
	"os"
	"strconv"
	"strings"
)

const usage = "usage: tool <greet NAME | repeat N WORD>"

func main() {
	os.Exit(run(os.Args[1:], os.Stdout, os.Stderr))
}

func run(args []string, stdout, stderr io.Writer) int {
	if len(args) == 0 {
		fmt.Fprintln(stderr, usage)
		return 2
	}
	switch args[0] {
	case "greet":
		if len(args) != 2 {
			fmt.Fprintln(stderr, usage)
			return 2
		}
		fmt.Fprintf(stdout, "Hello, %s!\n", args[1])
		return 0
	case "repeat":
		if len(args) != 3 {
			fmt.Fprintln(stderr, usage)
			return 2
		}
		n, err := strconv.Atoi(args[1])
		if err != nil || n < 0 {
			fmt.Fprintf(stderr, "repeat: invalid count %q\n", args[1])
			return 2
		}
		words := make([]string, n)
		for i := range words {
			words[i] = args[2]
		}
		fmt.Fprintln(stdout, strings.Join(words, " "))
		return 0
	default:
		fmt.Fprintf(stderr, "unknown command %q\n", args[0])
		return 2
	}
}
