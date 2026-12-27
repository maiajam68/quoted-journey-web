import { byId } from './dom';

/** The app is always on exactly one of these. */
export type Screen = 'ask' | 'moment' | 'breath';

const sections: Record<Screen, HTMLElement> = {
  ask: byId('ask', HTMLElement),
  moment: byId('moment', HTMLElement),
  breath: byId('breath', HTMLElement),
};

let current: Screen = 'ask';
const listeners = new Set<(screen: Screen) => void>();

export const currentScreen = (): Screen => current;

export function onScreenChange(listener: (screen: Screen) => void): void {
  listeners.add(listener);
}

export function show(screen: Screen): void {
  if (screen === current) return;
  current = screen;
  for (const [name, section] of Object.entries(sections)) section.hidden = name !== screen;
  document.body.classList.toggle('asking', screen === 'ask');
  listeners.forEach((listener) => listener(screen));
}
