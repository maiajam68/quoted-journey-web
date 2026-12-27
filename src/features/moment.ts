import { dayKey } from '../core/dates';
import { onJournalChange } from '../core/journal';
import { drawQuote, lineOfTheDay, quotesFor } from '../core/library';
import { pickOne } from '../core/random';
import { save, state } from '../core/store';
import { isListId, NEED_IDS, NEEDS } from '../data/needs';
import type { ListId, Quote } from '../types';
import { openDialog } from '../ui/dialogs';
import { byId, find, make, makeButton, wait } from '../ui/dom';
import { currentScreen, show } from '../ui/screens';

/** Choosing a need, then reading one quote at a time. */

const LONG_QUOTE = 95;
const SWIPE = 45;
const FADE = 460;

const figure = byId('quote', HTMLElement);
const words = find('blockquote', HTMLQuoteElement, figure);
const author = find('figcaption', HTMLElement, figure);
const needs = byId('needs', HTMLDivElement);
const tabs = byId('tabs', HTMLElement);

let quote: Quote | null = null;
let past: Quote[] = [];
let ahead: Quote[] = [];
let turning = false;
const listeners = new Set<() => void>();

export const currentQuote = (): Quote | null => quote;
export const isTurning = (): boolean => turning;

export function onQuoteChange(listener: () => void): void {
  listeners.add(listener);
}

function display(next: Quote): void {
  quote = next;
  const [text, by = ''] = next;
  words.textContent = text;
  words.classList.toggle('long', text.length > LONG_QUOTE);
  author.textContent = by;
  listeners.forEach((listener) => listener());
}

async function turnTo(next: Quote): Promise<void> {
  turning = true;
  figure.classList.add('away');
  await wait(FADE);
  display(next);
  figure.classList.remove('away');
  turning = false;
}

function next(): void {
  if (turning || !state.need) return;
  const upcoming = ahead.pop() ?? drawQuote(state.need, quote);
  if (!upcoming) return;
  if (quote) past.push(quote);
  void turnTo(upcoming);
}

function back(): void {
  const previous = turning ? undefined : past.pop();
  if (!previous) return;
  if (quote) ahead.push(quote);
  void turnTo(previous);
}

/** Opens a list, on a given quote if there is one. */
export function choose(list: ListId, chosen?: Quote): void {
  if (turning) return;
  const arriving = currentScreen() !== 'moment';
  const first = chosen ?? (arriving ? lineOfTheDay(list) : drawQuote(list, quote));
  if (!first) return;
  state.need = list;
  state.day = dayKey();
  save();
  past = [];
  ahead = [];
  paintTabs();
  show('moment');
  if (arriving) display(first);
  else void turnTo(first);
  tabs.querySelector('[aria-current=true]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
}

export function ask(): void {
  quote = null;
  show('ask');
}

function paintNeeds(): void {
  const choices = NEED_IDS.map((id) => {
    const button = makeButton(NEEDS[id].name, () => choose(id));
    button.dataset.need = id;
    button.append(make('span', { text: NEEDS[id].when }));
    return button;
  });
  const surprise = makeButton('I’m not sure. Surprise me', () => choose(pickOne(NEED_IDS) ?? 'calm'));
  surprise.dataset.need = 'any';
  needs.replaceChildren(...choices, surprise);
}

function paintTabs(): void {
  const lists: ListId[] = state.own.length ? [...NEED_IDS, 'own'] : NEED_IDS;
  tabs.replaceChildren(
    ...lists.map((id) => {
      const button = makeButton(id === 'own' ? 'My words' : NEEDS[id].name, () => choose(id));
      button.dataset.need = id;
      if (id === state.need) button.setAttribute('aria-current', 'true');
      return button;
    }),
  );
}

/** Tap for the next one, or swipe either way. */
function listenForGestures(): void {
  let start: { x: number; y: number } | null = null;
  let swiped = false;
  figure.addEventListener('pointerdown', ({ clientX, clientY }) => {
    start = { x: clientX, y: clientY };
    swiped = false;
  });
  figure.addEventListener('pointerup', ({ clientX, clientY }) => {
    if (!start) return;
    const dx = clientX - start.x;
    const dy = clientY - start.y;
    start = null;
    if (Math.abs(dx) <= SWIPE || Math.abs(dx) <= Math.abs(dy)) return;
    swiped = true;
    if (dx < 0) next();
    else back();
  });
  figure.addEventListener('pointercancel', () => (start = null));
  figure.addEventListener('click', () => {
    if (!swiped) next();
    swiped = false;
  });
  addEventListener('keydown', (event) => {
    if (currentScreen() !== 'moment' || openDialog()) return;
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key === 'ArrowRight') next();
    if (event.key === 'ArrowLeft') back();
  });
}

export function setUpMoment(): void {
  paintNeeds();
  listenForGestures();
  byId('home', HTMLButtonElement).addEventListener('click', ask);
  byId('next', HTMLButtonElement).addEventListener('click', next);
  onJournalChange(() => {
    if (state.need === 'own' && !state.own.length) {
      state.need = 'calm';
      save();
    }
    paintTabs();
  });

  // Asked once a day. Coming back later the same day goes straight to the words.
  if (isListId(state.need) && state.day === dayKey() && quotesFor(state.need).length) choose(state.need);
}
