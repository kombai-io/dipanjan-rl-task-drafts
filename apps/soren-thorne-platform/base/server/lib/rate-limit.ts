import { ApiError } from './errors.ts';

type Window = { ends: number; uses: number };

// The one local API process shares a window across tabs, independent of cookies.
// Reserve a slot before awaiting the vendor to bound concurrent lookup attempts.
export class AttemptLimit {
  private windows = new Map<string, Window>();
  constructor(
    private maximum: number,
    private intervalMs: number,
  ) {}

  take(key: string, at: Date) {
    const time = at.getTime();
    for (const [id, window] of this.windows) {
      if (time >= window.ends) this.windows.delete(id);
    }
    const window = this.windows.get(key) ?? { ends: time + this.intervalMs, uses: 0 };
    if (window.uses >= this.maximum) {
      throw new ApiError(
        429,
        'RATE_LIMITED',
        'Too many attempts. Please try again in fifteen minutes.',
      );
    }
    this.windows.set(key, window);
    window.uses++;
    return {
      refund: () => {
        window.uses--;
        if (window.uses === 0 && this.windows.get(key) === window) this.windows.delete(key);
      },
      exhausted: () => window.uses >= this.maximum,
    };
  }
}
