export type TrackId = 'go' | 'rust' | 'typescript' | 'nestjs';
export type Exercise = {
  id: string; track: TrackId; day: number; title: string; level: string;
  objective: string; instructions: string[]; starter: string; language: string;
  tests: { name: string; status: 'pending' }[]; hints: string[];
};

export const tracks: { id: TrackId; name: string; language: string; color: string; description: string }[] = [
  { id: 'go', name: 'Go', language: 'go', color: '#00ADD8', description: 'Backend systems, concurrency and distributed services' },
  { id: 'rust', name: 'Rust', language: 'rust', color: '#D97706', description: 'Ownership, memory safety and systems programming' },
  { id: 'typescript', name: 'TypeScript', language: 'typescript', color: '#3178C6', description: 'Types, generics, async programming and SDK design' },
  { id: 'nestjs', name: 'NestJS', language: 'typescript', color: '#E0234E', description: 'Dependency injection and production backend architecture' },
];

export const exercises: Record<TrackId, Exercise> = {
  go: {
    id: 'go-day-01-ex-01', track: 'go', day: 1, title: 'Calculate an order total', level: 'Beginner',
    objective: 'Write a function that validates an order and calculates its total.',
    instructions: ['Implement calculateTotal(price, quantity).', 'Reject a negative price.', 'Reject a quantity less than or equal to zero.', 'Return the price multiplied by quantity when the input is valid.'],
    language: 'go', starter: `package main\n\nimport "errors"\n\nfunc calculateTotal(price float64, quantity int) (float64, error) {\n    // TODO: validate the inputs and calculate the total\n    return 0, nil\n}\n`,
    tests: [{ name: 'Valid order returns the expected total', status: 'pending' }, { name: 'Negative price is rejected', status: 'pending' }, { name: 'Zero quantity is rejected', status: 'pending' }, { name: 'Negative quantity is rejected', status: 'pending' }],
    hints: ['Think about which inputs are valid before doing the multiplication.', 'The function already returns an error value. Use it to communicate invalid input.', 'The errors package is imported. Consider errors.New for validation failures.'],
  },
  rust: {
    id: 'rust-day-01-ex-01', track: 'rust', day: 1, title: 'Format a learner profile', level: 'Beginner',
    objective: 'Practice variables, strings, formatting and functions.',
    instructions: ['Implement profile_summary(name, age).', 'Return a String in the format: "Ada is 28 years old."', 'Do not print from inside the function; return the value.'],
    language: 'rust', starter: `fn profile_summary(name: &str, age: u8) -> String {\n    // TODO: return a formatted profile summary\n    String::new()\n}\n\nfn main() {\n    println!("{}", profile_summary("Ada", 28));\n}\n`,
    tests: [{ name: 'Returns the expected sentence', status: 'pending' }, { name: 'Works with a different name', status: 'pending' }],
    hints: ['The function must produce a value rather than print it.', 'Rust has a formatting macro that can create an owned String.', 'Look at format! and its placeholders.'],
  },
  typescript: {
    id: 'ts-day-01-ex-01', track: 'typescript', day: 1, title: 'Build a typed profile formatter', level: 'Foundation',
    objective: 'Use explicit parameter and return types to build a small reusable function.',
    instructions: ['Implement formatProfile(name, age).', 'The function must return a string.', 'Return the format: "Ada is 28 years old."', 'Do not use any.'],
    language: 'typescript', starter: `export function formatProfile(name: string, age: number): string {\n  // TODO: return a formatted profile\n  return '';\n}\n\nconsole.log(formatProfile('Ada', 28));\n`,
    tests: [{ name: 'Returns the expected sentence', status: 'pending' }, { name: 'Preserves the supplied name and age', status: 'pending' }, { name: 'Has an explicit string return type', status: 'pending' }],
    hints: ['Interpolate the two parameters into a sentence.', 'Template literals can embed expressions.', 'Use backticks and ${expression} placeholders.'],
  },
  nestjs: {
    id: 'nestjs-day-01-ex-01', track: 'nestjs', day: 1, title: 'Understand a provider', level: 'Foundation',
    objective: 'Identify the role of a NestJS provider and dependency injection.',
    instructions: ['Inspect the starter service.', 'Add a method named getStatus that returns "ready".', 'Keep the service independent of HTTP concerns.', 'The test suite will instantiate the submitted service class and call the method.'],
    language: 'typescript', starter: `export class HealthService {\n  // TODO: add getStatus(): string\n}\n`,
    tests: [{ name: 'Service exposes getStatus()', status: 'pending' }, { name: 'getStatus() returns ready', status: 'pending' }],
    hints: ['A provider is a class that can be managed by Nest dependency injection.', 'The requested method does not need parameters.', 'Return the literal string "ready".'],
  },
};
