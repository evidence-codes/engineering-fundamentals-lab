package lab

import "strings"

// Greet returns a greeting for name. A blank name greets the world.
func Greet(name string) string {
	return "Hello, " + normalize(name) + "!"
}

func normalize(name string) string {
	name = strings.TrimSpace(name)
	if name == "" {
		return "World"
	}
	return name
}
