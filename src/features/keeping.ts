import { findKept, keep, onJournalChange, removeKept, writeNote } from '../core/journal';
import { state } from '../core/store';
import type { KeptMoment, ListId, Quote } from '../types';
import { byId } from '../ui/dom';
import { toast } from '../ui/toast';
import { currentQuote, onQuoteChange } from './moment';

/** The heart, and writing a note about a quote. */

const heart = byId('keep', HTMLButtonElement);
const dialog = byId('noteBox', HTMLDialogElement);
const heading = byId('noteQuote', HTMLParagraphElement);
const field = byId('note', HTMLTextAreaElement);

let writing: { quote: Quote; need: ListId } | null = null;

function paintHeart(): void {
  const quote = currentQuote();
  const kept = quote !== null && findKept(quote[0]) !== undefined;
  heart.setAttribute('aria-pressed', String(kept));
  heart.title = kept ? 'Kept. Tap to remove' : 'Keep';
}

export function removeWithUndo(moment: KeptMoment): void {
  toast(moment.note ? 'Removed, with your note.' : 'Removed.', removeKept(moment));
}

export function openNote(quote: Quote, need: ListId): void {
  writing = { quote, need };
  heading.textContent = quote[0];
  field.value = findKept(quote[0])?.note ?? '';
  dialog.showModal();
}

export function setUpKeeping(): void {
  heart.addEventListener('click', () => {
    const quote = currentQuote();
    if (!quote) return;
    const kept = findKept(quote[0]);
    if (kept) return removeWithUndo(kept);
    keep(quote, state.need ?? 'calm');
    toast('Kept in Your moments.');
  });
  byId('write', HTMLButtonElement).addEventListener('click', () => {
    const quote = currentQuote();
    if (quote) openNote(quote, state.need ?? 'calm');
  });
  field.addEventListener('input', () => {
    if (writing) writeNote(writing.quote, writing.need, field.value);
  });
  onQuoteChange(paintHeart);
  onJournalChange(paintHeart);
}
