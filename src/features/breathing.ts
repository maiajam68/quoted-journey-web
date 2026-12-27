import { openDialog } from '../ui/dialogs';
import { byId, prefersCalm } from '../ui/dom';
import { currentScreen, onScreenChange, show } from '../ui/screens';
import { isTurning } from './moment';

/** Five slow breaths: in for 4 seconds, out for 6. */

const BREATHS = 5;
const SETTLE = 3000;
const IN = 4000;
const OUT = 6000;
const LAST_WORD = 2200;

/** How far each layer of light opens: [closed, open]. The outer ones reach further. */
const REACH: readonly (readonly [number, number])[] = [
  [0.44, 1.06],
  [0.43, 0.92],
  [0.42, 0.79],
  [0.41, 0.67],
  [0.52, 0.8],
];
/** Each layer starts a little after the one before it. */
const TRAIL = 170;

const layers = [...byId('orb', HTMLDivElement).querySelectorAll('i')];
const cue = byId('cue', HTMLParagraphElement);
const progress = byId('dots', HTMLDivElement);
const dots = [...progress.children];
const startButton = byId('breathe', HTMLButtonElement);
const stopButton = byId('stop', HTMLButtonElement);

let session: AbortController | null = null;
let cueTimer: ReturnType<typeof setTimeout> | undefined;

function say(text: string): void {
  cue.classList.add('fade');
  clearTimeout(cueTimer);
  cueTimer = setTimeout(() => {
    cue.textContent = text;
    cue.classList.remove('fade');
  }, 260);
}

function pause(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((done, stopped) => {
    const timer = setTimeout(done, ms);
    signal.addEventListener('abort', () => {
      clearTimeout(timer);
      stopped(signal.reason);
    });
  });
}

function move(direction: 'open' | 'close', ms: number): void {
  if (prefersCalm()) return;
  layers.forEach((layer, i) => {
    const [closed, open] = REACH[i] ?? [0.5, 0.8];
    const depth = Math.min(i, 3);
    const scales = direction === 'open' ? [closed, open] : [open, closed];
    layer.animate(
      scales.map((scale) => ({ transform: `scale(${scale})` })),
      {
        duration: ms - 3 * TRAIL,
        delay: TRAIL * (direction === 'open' ? 3 - depth : depth),
        easing: 'cubic-bezier(.42, 0, .4, 1)',
        fill: 'both',
      },
    );
  });
}

function reset(): void {
  layers.forEach((layer, i) => {
    const [closed, open] = REACH[i] ?? [0.5, 0.8];
    for (const animation of layer.getAnimations()) {
      if (!(animation instanceof CSSAnimation)) animation.cancel(); // Leave the slow turning alone.
    }
    layer.style.transform = `scale(${prefersCalm() ? (closed + open) / 2 : closed})`;
  });
  dots.forEach((dot) => dot.classList.remove('done'));
  progress.setAttribute('aria-label', 'Five breaths');
  cue.textContent = '';
}

/** Keeps the screen on, where the browser allows it. */
async function stayAwake(signal: AbortSignal): Promise<void> {
  try {
    const lock = await navigator.wakeLock.request('screen');
    if (signal.aborted) await lock.release();
    else signal.addEventListener('abort', () => void lock.release());
  } catch {
    // Not available here. Breathing still works.
  }
}

async function breathe(signal: AbortSignal): Promise<void> {
  say('Settle in');
  await pause(SETTLE, signal);
  for (const [i, dot] of dots.entries()) {
    say('Breathe in');
    move('open', IN);
    await pause(IN, signal);
    say('Breathe out');
    move('close', OUT);
    await pause(OUT, signal);
    dot.classList.add('done');
    progress.setAttribute('aria-label', `${i + 1} of ${BREATHS} breaths done`);
  }
  say('Read it again');
  await pause(LAST_WORD, signal);
}

async function start(): Promise<void> {
  if (isTurning()) return;
  session = new AbortController();
  const { signal } = session;
  show('breath');
  reset();
  stopButton.focus({ preventScroll: true });
  void stayAwake(signal);
  try {
    await breathe(signal);
    finish();
  } catch {
    // Stopped early, which is fine.
  }
}

function finish(): void {
  show('moment');
  startButton.focus({ preventScroll: true });
}

export function setUpBreathing(): void {
  startButton.addEventListener('click', () => void start());
  stopButton.addEventListener('click', finish);
  addEventListener('keydown', ({ key }) => {
    if (key === 'Escape' && currentScreen() === 'breath' && !openDialog()) finish();
  });
  // Leaving this screen, however it happens, ends the session.
  onScreenChange((screen) => {
    if (screen !== 'breath') session?.abort();
  });
}
