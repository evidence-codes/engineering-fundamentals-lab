/** Bounded concurrency gate: at most `concurrency` jobs run, at most `maxQueued` wait. */
export class ConcurrencyGate {
  private active = 0;
  private waiting: Array<() => void> = [];
  constructor(readonly concurrency: number, readonly maxQueued: number) {}

  get stats() { return { active: this.active, queued: this.waiting.length, concurrency: this.concurrency, maxQueued: this.maxQueued }; }

  /** Returns undefined when the queue is full (caller should respond 503). */
  async run<T>(job: () => Promise<T>): Promise<T | undefined> {
    if (this.active >= this.concurrency) {
      if (this.waiting.length >= this.maxQueued) return undefined;
      await new Promise<void>(resolve => this.waiting.push(resolve));
    } else {
      this.active += 1;
    }
    try {
      return await job();
    } finally {
      const next = this.waiting.shift();
      if (next) next(); else this.active -= 1;
    }
  }
}

/** Fixed-window per-key limiter, used as a second line of abuse protection behind the web app. */
export class RateLimiter {
  private windows = new Map<string, { start: number; count: number }>();
  constructor(readonly limit: number, readonly windowMs: number) {}
  allow(key: string, now = Date.now()): boolean {
    const current = this.windows.get(key);
    if (!current || now - current.start >= this.windowMs) {
      this.windows.set(key, { start: now, count: 1 });
      if (this.windows.size > 10_000) this.prune(now);
      return true;
    }
    current.count += 1;
    return current.count <= this.limit;
  }
  private prune(now: number) {
    for (const [key, value] of this.windows) if (now - value.start >= this.windowMs) this.windows.delete(key);
  }
}
