import { describe, expect, it } from 'vitest';
import { parseState } from '../src/core/store';

const empty = { need: null, day: '', photo: '', kept: [], own: [] };

describe('parseState', () => {
  it.each([null, '', 'not json', 'null', '[]', '{"kept":5,"own":"x","need":"sleep"}'])(
    'starts fresh from %j',
    (raw) => expect(parseState(raw)).toEqual(empty),
  );

  it('reads what the first version of the app saved', () => {
    const kept = { text: 'Be here.', by: 'Someone', need: 'calm', at: 1798346736000, note: 'Yes.' };
    const saved = { need: 'hope', day: '2026-12-26', photo: 'fuji', kept: [kept], own: [['Mine.', '']] };
    expect(parseState(JSON.stringify(saved))).toEqual(saved);
  });

  it('drops damaged entries and keeps the good ones', () => {
    const { kept, own } = parseState('{"kept":[null,{"by":"x"},{"text":"Good"}],"own":[[],["Fine"],7]}');
    expect(kept).toEqual([{ text: 'Good', by: '', need: 'calm', at: 0, note: '' }]);
    expect(own).toEqual([['Fine', '']]);
  });
});
