/** Finds an element that must exist, already typed: byId('note', HTMLTextAreaElement). */
export function byId<T extends HTMLElement>(id: string, type: new () => T): T {
  const element = document.getElementById(id);
  if (!(element instanceof type)) throw new Error(`Expected #${id} to be a ${type.name}`);
  return element;
}

export function find<T extends Element>(selector: string, type: new () => T, root: ParentNode = document): T {
  const element = root.querySelector(selector);
  if (!(element instanceof type)) throw new Error(`Expected ${selector} to be a ${type.name}`);
  return element;
}

/** Makes an element. Text is always set as text, never as HTML. */
export function make<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  { className, text }: { className?: string; text?: string } = {},
  ...children: Node[]
): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  element.append(...children);
  return element;
}

export function makeButton(text: string, onClick: () => void, className?: string): HTMLButtonElement {
  const button = make('button', { text, ...(className && { className }) });
  button.type = 'button';
  button.addEventListener('click', onClick);
  return button;
}

export const wait = (ms: number): Promise<void> => new Promise((done) => setTimeout(done, ms));

export const prefersCalm = (): boolean => matchMedia('(prefers-reduced-motion: reduce)').matches;
