export function firstAndCount<T>(items: T[]): { first: T | undefined; count: number } {
  // TODO: accept readonly arrays
  return { first: items[0], count: 0 };
}

export function sortedCopy(values: number[]): number[] {
  return values.sort();
}

export function minMax(values: number[]): [min: number, max: number] | undefined {
  // TODO
  return undefined;
}

export function parseCoordinate(text: string): [lat: number, lng: number] {
  // TODO: validate, and make the result readonly
  return [0, 0];
}
