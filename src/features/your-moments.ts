import { friendlyDay } from '../core/dates';
import { addOwn, findKept, onJournalChange, removeOwn } from '../core/journal';
import { state } from '../core/store';
import type { ListId, Quote } from '../types';
import { byId, make, makeButton } from '../ui/dom';
import { toast } from '../ui/toast';
import { openNote, removeWithUndo } from './keeping';
import { choose } from './moment';

/** The list of everything kept, plus the form for adding your own words. */

const dialog = byId('keptBox', HTMLDialogElement);
const list = byId('kept', HTMLUListElement);
const form = byId('own', HTMLFormElement);
const wordsField = byId('ownText', HTMLTextAreaElement);
const authorField = byId('ownBy', HTMLInputElement);

interface Row {
  quote: Quote;
  need: ListId;
  label: string;
  note: string;
  remove: () => void;
}

function rows(): Row[] {
  const own = state.own
    .filter(([text]) => !findKept(text)) // Shown once, with its note, if it was kept as well.
    .map((quote): Row => ({
      quote,
      need: 'own',
      label: 'My words',
      note: '',
      remove: () => toast('Removed.', removeOwn(quote)),
    }));
  const kept = state.kept.map((moment): Row => ({
    quote: [moment.text, moment.by],
    need: moment.need,
    label: friendlyDay(moment.at),
    note: moment.note.trim(),
    remove: () => removeWithUndo(moment),
  }));
  return [...own, ...kept];
}

function open({ quote, need }: Row): void {
  dialog.close();
  choose(need === 'own' && !state.own.length ? 'calm' : need, quote);
}

function toItem(row: Row): HTMLLIElement {
  const [text, by] = row.quote;
  const words = makeButton(text, () => open(row), 'words');
  if (by) words.append(make('br'), make('span', { text: by }));
  const tools = make(
    'span',
    {},
    makeButton(row.note ? 'Edit note' : 'Write', () => openNote(row.quote, row.need)),
    makeButton('Remove', row.remove),
  );
  return make(
    'li',
    {},
    words,
    ...(row.note ? [make('p', { className: 'said', text: row.note })] : []),
    make('div', { className: 'row' }, make('span', { text: row.label }), tools),
  );
}

function paint(): void {
  const items = rows().map(toItem);
  const empty = 'Nothing here yet. Tap the heart on a line you like, or add your own above.';
  list.replaceChildren(...(items.length ? items : [make('li', { className: 'none', text: empty })]));
}

export function setUpYourMoments(): void {
  byId('openKept', HTMLButtonElement).addEventListener('click', () => {
    paint();
    dialog.showModal();
    dialog.scrollTop = 0;
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const text = wordsField.value.trim().replace(/\s+/g, ' ');
    if (!text) return wordsField.focus();
    if (!addOwn(text, authorField.value.trim())) return toast('You’ve already added that one.');
    form.reset();
    toast('Added. You’ll find it under My words.');
  });
  onJournalChange(() => {
    if (dialog.open) paint();
  });
}
