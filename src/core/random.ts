export function shuffled<T>(list: readonly T[]): T[] {
  const result = [...list];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j] as T, result[i] as T];
  }
  return result;
}

export const pickOne = <T>(list: readonly T[]): T | undefined => shuffled(list)[0];

/** Hands out everything once, in random order, before anything repeats. */
export class Bag<T> {
  private left: T[] = [];

  constructor(
    private readonly source: () => readonly T[],
    private readonly same: (a: T, b: T) => boolean = Object.is,
  ) {}

  /** The next item, avoiding `last` so the same one never shows twice in a row. */
  draw(last?: T | null): T | undefined {
    if (!this.left.length) this.left = shuffled(this.source());
    const top = this.left.at(-1);
    if (this.left.length > 1 && top !== undefined && last != null && this.same(top, last)) {
      this.left.unshift(this.left.pop() as T);
    }
    return this.left.pop();
  }

  /** Start over, for when the source list has changed. */
  reset(): void {
    this.left = [];
  }
}
