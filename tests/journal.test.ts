import { beforeEach, describe, expect, it } from 'vitest';
import { addOwn, findKept, keep, removeKept, removeOwn, writeNote } from '../src/core/journal';
import { state } from '../src/core/store';
import type { Quote } from '../src/types';

const quote: Quote = ['Begin anywhere.', 'Someone'];

beforeEach(() => {
  state.kept = [];
  state.own = [];
});

describe('keeping', () => {
  it('keeps a quote only once', () => {
    keep(quote, 'calm');
    keep(quote, 'hope');
    expect(state.kept).toHaveLength(1);
    expect(findKept(quote[0])?.need).toBe('calm');
  });

  it('puts a removed quote back where it was, with its note', () => {
    keep(['First'], 'calm');
    writeNote(quote, 'calm', 'My note');
    keep(['Last'], 'calm');
    const undo = removeKept(findKept(quote[0])!);
    expect(findKept(quote[0])).toBeUndefined();
    undo();
    expect(state.kept.map(({ text }) => text)).toEqual(['Last', quote[0], 'First']);
    expect(findKept(quote[0])?.note).toBe('My note');
  });
});

describe('notes', () => {
  it('keeps the quote when something is written', () => {
    writeNote(quote, 'calm', 'Hello');
    expect(findKept(quote[0])?.note).toBe('Hello');
  });

  it('does not keep a quote for an empty note', () => {
    writeNote(quote, 'calm', '   ');
    expect(state.kept).toEqual([]);
  });

  it('can be cleared without losing the quote', () => {
    writeNote(quote, 'calm', 'Hello');
    writeNote(quote, 'calm', '');
    expect(findKept(quote[0])?.note).toBe('');
  });
});

describe('own words', () => {
  it('refuses the same words twice, and can undo a removal', () => {
    expect(addOwn('Rest is allowed.', '')).toBe(true);
    expect(addOwn('Rest is allowed.', 'Me')).toBe(false);
    const undo = removeOwn(state.own[0]!);
    expect(state.own).toEqual([]);
    undo();
    expect(state.own).toEqual([['Rest is allowed.', '']]);
  });
});
