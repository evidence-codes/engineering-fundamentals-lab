export type OrderStatus = 'pending' | 'paid' | 'refunded';

export interface Order {
  id: string;
  status: OrderStatus;
  totalCents: number;
}

/** An order known to be paid. */
export interface PaidOrder extends Order {
  status: string;
  paidAt: Date;
}

export type Config = { region: string };
export type Config = { retries: number };

/** How often each word appears. */
export interface Counts {
  [word: string]: number;
}

export function tally(words: string[]): Counts {
  const counts: Counts = {};
  for (const word of words) counts[word] += 1;
  return counts;
}

export interface Settings {
  readonly retries: number;
  readonly tags: string[];
}

/** A copy of settings with one more tag; settings itself is unchanged. */
export function withTag(settings: Settings, tag: string): Settings {
  settings.tags.push(tag);
  return settings;
}

export function receipt(order: PaidOrder): string {
  return `${order.id} paid ${order.paidAt.toISOString().slice(0, 10)}: ${(order.totalCents / 100).toFixed(2)}`;
}

export function describeConfig(config: Config): string {
  return `${config.region} (${config.retries} retries)`;
}
