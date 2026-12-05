export function firstAndCount<T>(items: readonly T[]): { first: T | undefined; count: number } {
  return { first: items[0], count: items.length };
}

export function sortedCopy(values: readonly number[]): number[] {
  return values.toSorted((a, b) => a - b);
}

export function minMax(values: readonly number[]): [min: number, max: number] | undefined {
  if (values.length === 0) return undefined;
  return [Math.min(...values), Math.max(...values)];
}

export function parseCoordinate(text: string): readonly [lat: number, lng: number] {
  const raw = text.split(',');
  if (raw.length !== 2 || raw.some((part) => part.trim() === '')) {
    throw new RangeError(`expected "lat,lng", got "${text}"`);
  }
  const parts = raw.map((part) => Number(part.trim()));
  const [lat, lng] = parts as [number, number];
  if (!Number.isFinite(lat) || lat < -90 || lat > 90) {
    throw new RangeError(`latitude out of range: "${text}"`);
  }
  if (!Number.isFinite(lng) || lng < -180 || lng > 180) {
    throw new RangeError(`longitude out of range: "${text}"`);
  }
  return [lat, lng];
}
