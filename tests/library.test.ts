import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { lineOfTheDay } from '../src/core/library';
import { NEED_IDS } from '../src/data/needs';
import { PHOTOS, photoUrl } from '../src/data/photos';
import { QUOTES } from '../src/data/quotes';

describe('the quotes', () => {
  const all = NEED_IDS.flatMap((id) => QUOTES[id]);

  it('are all different and none are blank', () => {
    const texts = all.map(([text]) => text);
    expect(new Set(texts).size).toBe(texts.length);
    expect(texts.every((text) => text.trim().length > 0)).toBe(true);
  });

  it.each(NEED_IDS)('has plenty for %s', (id) => expect(QUOTES[id].length).toBeGreaterThanOrEqual(30));
});

describe('the photos', () => {
  it.each(PHOTOS.map(({ name }) => name))('has a file for %s', (name) =>
    expect(existsSync(`public/${photoUrl(name)}`)).toBe(true),
  );
});

describe('the line of the day', () => {
  it('stays the same all day and changes over the week', () => {
    expect(lineOfTheDay('calm', '2026-12-26')).toBe(lineOfTheDay('calm', '2026-12-26'));
    const week = [20, 21, 22, 23, 24, 25, 26].map((day) => lineOfTheDay('calm', `2026-12-${day}`));
    expect(new Set(week).size).toBeGreaterThan(3);
  });
});
