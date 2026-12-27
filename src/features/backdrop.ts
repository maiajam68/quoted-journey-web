import { pickOne } from '../core/random';
import { save, state } from '../core/store';
import { PHOTOS, photoUrl } from '../data/photos';
import type { Photo } from '../types';

/** One random photo each time the app opens. */

const layers = [...document.querySelectorAll<HTMLElement>('#sky .photo')];
let current: Photo | null = null;

export const currentPhoto = (): Photo | null => current;

export async function loadPhoto(name: string): Promise<HTMLImageElement> {
  const image = new Image();
  image.src = photoUrl(name);
  await image.decode();
  return image;
}

export async function changePhoto(): Promise<void> {
  // Any photo except the one from last time.
  const photo = pickOne(PHOTOS.filter(({ name }) => name !== state.photo));
  if (!photo) return;
  try {
    await loadPhoto(photo.name);
  } catch {
    return; // Offline and not saved yet: keep what's there.
  }
  current = photo;
  state.photo = photo.name;
  save();

  const next = layers.find((layer) => !layer.classList.contains('on')) ?? layers[0];
  if (next) {
    next.style.backgroundImage = `url(${photoUrl(photo.name)})`;
    next.style.backgroundPosition = `${photo.x}% 50%`;
  }
  layers.forEach((layer) => layer.classList.toggle('on', layer === next));
  document.body.classList.toggle('onlight', photo.ink === 'dark');
  document.body.classList.toggle('busy', photo.busy ?? false);
}
