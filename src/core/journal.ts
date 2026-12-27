import type { KeptMoment, ListId, Quote } from '../types';
import { save, state } from './store';

/** The lines someone kept, the notes they wrote, and the words they added. */

const listeners = new Set<() => void>();

export function onJournalChange(listener: () => void): void {
  listeners.add(listener);
}

function changed(): void {
  save();
  listeners.forEach((listener) => listener());
}

export const findKept = (text: string): KeptMoment | undefined =>
  state.kept.find((moment) => moment.text === text);

export function keep([text, by = '']: Quote, need: ListId): KeptMoment {
  const existing = findKept(text);
  if (existing) return existing;
  const moment: KeptMoment = { text, by, need, at: Date.now(), note: '' };
  state.kept.unshift(moment);
  changed();
  return moment;
}

/** Writing about a line keeps it too. An empty note alone keeps nothing. */
export function writeNote(quote: Quote, need: ListId, note: string): void {
  if (!findKept(quote[0]) && !note.trim()) return;
  keep(quote, need).note = note;
  changed();
}

/** Takes an item out of a list and returns a way to put it back where it was. */
function take<T>(list: T[], item: T): () => void {
  const index = list.indexOf(item);
  if (index < 0) return () => {};
  list.splice(index, 1);
  changed();
  return () => {
    list.splice(index, 0, item);
    changed();
  };
}

export const removeKept = (moment: KeptMoment): (() => void) => take(state.kept, moment);
export const removeOwn = (quote: Quote): (() => void) => take(state.own, quote);

/** Returns false if they already added the same words. */
export function addOwn(text: string, by: string): boolean {
  if (state.own.some((quote) => quote[0] === text)) return false;
  state.own.unshift([text, by]);
  changed();
  return true;
}
