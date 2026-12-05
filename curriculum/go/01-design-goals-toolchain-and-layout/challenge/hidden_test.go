package lab

import (
	"go/ast"
	"go/format"
	"go/parser"
	"go/token"
	"os"
	"testing"
	"unicode"
)

func TestGreetUsesTheName(t *testing.T) {
	if got := Greet("Ada"); got != "Hello, Ada!" {
		t.Fatalf(`Greet("Ada") = %q, want "Hello, Ada!"`, got)
	}
}

func TestGreetTrimsWhitespace(t *testing.T) {
	if got := Greet("  Lin \t"); got != "Hello, Lin!" {
		t.Fatalf(`Greet("  Lin \t") = %q, want "Hello, Lin!"`, got)
	}
}

func TestGreetDefaultsToWorld(t *testing.T) {
	for _, in := range []string{"", "   ", "\n"} {
		if got := Greet(in); got != "Hello, World!" {
			t.Errorf("Greet(%q) = %q, want \"Hello, World!\"", in, got)
		}
	}
}

func TestHelperIsUnexported(t *testing.T) {
	file, err := parser.ParseFile(token.NewFileSet(), "solution.go", nil, 0)
	if err != nil {
		t.Fatalf("parse solution.go: %v", err)
	}
	unexported := 0
	for _, decl := range file.Decls {
		if fn, ok := decl.(*ast.FuncDecl); ok && fn.Recv == nil && fn.Name.Name != "Greet" {
			if unicode.IsUpper(rune(fn.Name.Name[0])) {
				t.Errorf("helper %s is exported; start its name with a lower-case letter", fn.Name.Name)
			} else {
				unexported++
			}
		}
	}
	if unexported == 0 {
		t.Error("expected the trimming/defaulting logic in an unexported helper function")
	}
}

func TestFileIsGofmtClean(t *testing.T) {
	src, err := os.ReadFile("solution.go")
	if err != nil {
		t.Fatalf("read solution.go: %v", err)
	}
	formatted, err := format.Source(src)
	if err != nil {
		t.Fatalf("gofmt could not parse the file: %v", err)
	}
	if string(formatted) != string(src) {
		t.Fatal("solution.go is not gofmt-formatted: use tabs for indentation and canonical spacing (run gofmt mentally on each line)")
	}
}
