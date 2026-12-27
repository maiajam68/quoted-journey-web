import { openDialog } from './dialogs';
import { byId, makeButton } from './dom';

const box = byId('toast', HTMLParagraphElement);
let timer: ReturnType<typeof setTimeout> | undefined;

/** A short message at the bottom of the screen, with an optional way to undo. */
export function toast(message: string, undo?: () => void): void {
  box.textContent = message;
  if (undo) {
    box.append(
      makeButton('Undo', () => {
        undo();
        box.classList.remove('on');
      }),
    );
  }
  // It has to sit inside an open dialog to be seen above it.
  const dialog = openDialog();
  (dialog ?? document.body).append(box);
  dialog?.addEventListener('close', () => document.body.append(box), { once: true });
  box.classList.add('on');
  clearTimeout(timer);
  timer = setTimeout(() => box.classList.remove('on'), undo ? 6000 : 3200);
}
