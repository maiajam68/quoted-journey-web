import type { Photo } from '../types';

/** Each one is public/photos/<name>.webp. */
export const PHOTOS: readonly Photo[] = [
  { name: 'aurora', ink: 'light', x: 30 },
  { name: 'beach', ink: 'dark', x: 35 },
  { name: 'clouds', ink: 'dark', x: 30 },
  { name: 'cosmos', ink: 'dark', x: 46, busy: true },
  { name: 'above', ink: 'dark', x: 40 },
  { name: 'moon', ink: 'light', x: 50 },
  { name: 'milkyway', ink: 'light', x: 48 },
  { name: 'fuji', ink: 'light', x: 52 },
  { name: 'pines', ink: 'light', x: 48 },
  { name: 'peaks', ink: 'dark', x: 4, busy: true },
];

export const photoUrl = (name: string): string => `photos/${name}.webp`;
