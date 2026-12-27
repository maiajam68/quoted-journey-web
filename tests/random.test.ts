import { describe, expect, it } from 'vitest';
import { Bag, shuffled } from '../src/core/random';

describe('shuffled', () => {
  it('keeps every item and leaves the original alone', () => {
    const list = [1, 2, 3, 4, 5];
    expect(shuffled(list).sort()).toEqual([1, 2, 3, 4, 5]);
    expect(list).toEqual([1, 2, 3, 4, 5]);
  });
});

describe('Bag', () => {
  it('hands out everything once before repeating', () => {
    const bag = new Bag(() => ['a', 'b', 'c', 'd']);
    const round = () => [bag.draw(), bag.draw(), bag.draw(), bag.draw()].sort();
    expect(round()).toEqual(['a', 'b', 'c', 'd']);
    expect(round()).toEqual(['a', 'b', 'c', 'd']);
  });

  it('never gives the same item twice in a row', () => {
    const bag = new Bag(() => ['a', 'b', 'c']);
    let last: string | undefined;
    for (let i = 0; i < 300; i++) {
      const item = bag.draw(last);
      expect(item).not.toBe(last);
      last = item;
    }
  });

  it('gives nothing when there is nothing', () => {
    expect(new Bag(() => []).draw()).toBeUndefined();
  });
});
