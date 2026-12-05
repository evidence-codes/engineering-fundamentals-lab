/** Bounded output capture that keeps the beginning and the end of a stream. */
export class BoundedCapture {
  private head = '';
  private tail = '';
  private dropped = 0;
  total = 0;
  constructor(private readonly headLimit: number, private readonly tailLimit: number) {}

  push(chunk: string) {
    this.total += chunk.length;
    if (this.head.length < this.headLimit) {
      const take = this.headLimit - this.head.length;
      this.head += chunk.slice(0, take);
      chunk = chunk.slice(take);
    }
    if (!chunk) return;
    this.tail += chunk;
    if (this.tail.length > this.tailLimit) {
      this.dropped += this.tail.length - this.tailLimit;
      this.tail = this.tail.slice(-this.tailLimit);
    }
  }

  get truncated() { return this.dropped > 0; }

  toString() {
    return this.dropped ? `${this.head}\n… [${this.dropped} characters of output omitted] …\n${this.tail}` : this.head + this.tail;
  }
}

export function truncateForDisplay(text: string, limit: number): { text: string; truncated: boolean } {
  if (text.length <= limit) return { text, truncated: false };
  const half = Math.floor(limit / 2);
  return { text: `${text.slice(0, half)}\n… [output truncated] …\n${text.slice(-half)}`, truncated: true };
}
