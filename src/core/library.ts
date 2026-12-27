import { QUOTES } from '../data/quotes';
import type { ListId, Quote } from '../types';
import { dayKey } from './dates';
import { onJournalChange } from './journal';
import { Bag } from './random';
import { state } from './store';

/** Decides which quote comes next. */

export const quotesFor = (list: ListId): readonly Quote[] => (list === 'own' ? state.own : QUOTES[list]);

const bags = new Map<ListId, Bag<Quote>>();

export function drawQuote(list: ListId, last?: Quote | null): Quote | undefined {
  let bag = bags.get(list);
  if (!bag) {
    bag = new Bag(
      () => quotesFor(list),
      (a, b) => a[0] === b[0],
    );
    bags.set(list, bag);
  }
  return bag.draw(last);
}

onJournalChange(() => bags.get('own')?.reset());

/** The first line for each need stays the same all day. */
export function lineOfTheDay(list: ListId, day = dayKey()): Quote | undefined {
  const quotes = quotesFor(list);
  let hash = 7;
  for (const char of day + list) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return quotes[hash % quotes.length];
}
