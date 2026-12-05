/** Parses each text as a base-10 integer. */
export function toNumbers(texts: string[]): number[] {
  return texts.map(parseInt);
}

export function pad(value: string, width: number): string;
export function pad(value: number, width: number): string;
export function pad(value: string | number, width: number): string {
  return String(value).padStart(width, ' ');
}

/** Pads every value to a column of the given width. */
export function padAll(values: Array<string | number>, width: number): string[] {
  return values.map((value) => pad(value, width));
}

export const isBlank = (text: string) => {
  text.trim().length === 0;
};

/** The names that are not blank. */
export function nonBlank(names: string[]): string[] {
  return names.filter((name) => !isBlank(name));
}
