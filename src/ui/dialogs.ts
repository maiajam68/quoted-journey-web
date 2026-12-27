/** The dialog on top, if any is open. */
export const openDialog = (): HTMLDialogElement | null => {
  const open = document.querySelectorAll<HTMLDialogElement>('dialog[open]');
  return open[open.length - 1] ?? null;
};

/** Closes a dialog from its own button or a tap outside it. */
export function setUpDialogs(): void {
  for (const dialog of document.querySelectorAll('dialog')) {
    dialog.addEventListener('click', ({ target }) => {
      if (target === dialog || (target instanceof Element && target.closest('[data-close]'))) dialog.close();
    });
  }
}
