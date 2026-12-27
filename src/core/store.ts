import { isListId } from '../data/needs';
import type { KeptMoment, Quote, SavedState } from '../types';

/** Changing this name would lose what people have already saved. */
const KEY = 'mindful-moments-v1';

const text = (value: unknown): string => (typeof value === 'string' ? value : '');

function toKept(value: unknown): KeptMoment[] {
  if (typeof value !== 'object' || value === null) return [];
  const item = value as Partial<Record<keyof KeptMoment, unknown>>;
  if (!text(item.text)) return [];
  return [
    {
      text: text(item.text),
      by: text(item.by),
      need: isListId(item.need) ? item.need : 'calm',
      at: typeof item.at === 'number' ? item.at : 0,
      note: text(item.note),
    },
  ];
}

const toQuote = (value: unknown): Quote[] =>
  Array.isArray(value) && text(value[0]) ? [[text(value[0]), text(value[1])]] : [];

/** Reads saved data without trusting it: anything missing or damaged falls back to empty. */
export function parseState(raw: string | null): SavedState {
  let data: Partial<Record<keyof SavedState, unknown>> = {};
  try {
    data = (JSON.parse(raw ?? '{}') as typeof data | null) ?? {};
  } catch {
    // Not readable. Start fresh.
  }
  return {
    need: isListId(data.need) ? data.need : null,
    day: text(data.day),
    photo: text(data.photo),
    kept: Array.isArray(data.kept) ? data.kept.flatMap(toKept) : [],
    own: Array.isArray(data.own) ? data.own.flatMap(toQuote) : [],
  };
}

function read(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export const state: SavedState = parseState(read());

let onFailure: (() => void) | undefined;

/** Called once if this browser refuses to save. */
export function onSaveFailure(handler: () => void): void {
  onFailure = handler;
}

export function save(): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    onFailure?.();
    onFailure = undefined;
  }
}
