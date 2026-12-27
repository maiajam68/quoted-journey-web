import type { Photo, Quote } from '../types';
import { byId } from '../ui/dom';
import { toast } from '../ui/toast';
import { currentPhoto, loadPhoto } from './backdrop';
import { currentQuote, isTurning } from './moment';

/** Turns the quote into a picture to save or send. */

const WIDTH = 1080;
const HEIGHT = 1350;
const MARGIN = 100;
const LINE_HEIGHT = 1.36;
const MAX_TEXT_HEIGHT = 850;
const SIZES = { largest: 76, smallest: 36, step: 4 };
const FONTS = {
  words: (size: number) => `italic 500 ${size}px Literata`,
  author: '500 34px Figtree',
  name: '500 28px Lora',
};

const dialog = byId('picBox', HTMLDialogElement);
const image = byId('pic', HTMLImageElement);
const shareButton = byId('sharePic', HTMLButtonElement);
const saveLink = byId('savePic', HTMLAnchorElement);

let file: File | null = null;

function wrap(pen: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(' ')) {
    const longer = line ? `${line} ${word}` : word;
    if (line && pen.measureText(longer).width > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = longer;
    }
  }
  return [...lines, line];
}

/** The largest text size that fits. */
function fit(pen: CanvasRenderingContext2D, text: string): { size: number; lines: string[] } {
  const maxWidth = WIDTH - 2 * MARGIN;
  for (let size = SIZES.largest; ; size -= SIZES.step) {
    pen.font = FONTS.words(size);
    const lines = wrap(pen, text, maxWidth);
    const tooTall = lines.length * size * LINE_HEIGHT > MAX_TEXT_HEIGHT;
    const tooWide = lines.some((line) => pen.measureText(line).width > maxWidth);
    if ((!tooTall && !tooWide) || size <= SIZES.smallest) return { size, lines };
  }
}

async function draw([text, by]: Quote, photo: Photo): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const pen = canvas.getContext('2d');
  if (!pen) throw new Error('No canvas here');

  const [background] = await Promise.all([
    loadPhoto(photo.name),
    ...[FONTS.words(SIZES.largest), FONTS.author, FONTS.name].map((font) => document.fonts.load(font)),
  ]);
  const scale = Math.max(WIDTH / background.width, HEIGHT / background.height);
  const [w, h] = [background.width * scale, background.height * scale];
  pen.drawImage(background, ((WIDTH - w) * photo.x) / 100, (HEIGHT - h) / 2, w, h);

  const onLight = photo.ink === 'dark';
  pen.fillStyle = onLight ? `rgba(255, 255, 255, ${photo.busy ? 0.52 : 0.34})` : 'rgba(12, 20, 34, .32)';
  pen.fillRect(0, 0, WIDTH, HEIGHT);

  pen.fillStyle = onLight ? '#152a38' : '#fff';
  pen.textAlign = 'center';
  const { size, lines } = fit(pen, text);
  let y = (HEIGHT - lines.length * size * LINE_HEIGHT - (by ? 80 : 0)) / 2 + size * 0.86;
  for (const line of lines) {
    pen.fillText(line, WIDTH / 2, y);
    y += size * LINE_HEIGHT;
  }
  if (by) {
    pen.font = FONTS.author;
    pen.fillText(by, WIDTH / 2, y + 26);
  }
  pen.font = FONTS.name;
  pen.fillText('Mindful Moments', WIDTH / 2, HEIGHT - 76);

  return new Promise((done, failed) => {
    canvas.toBlob((blob) => (blob ? done(blob) : failed(new Error('No picture'))), 'image/jpeg', 0.92);
  });
}

async function open(): Promise<void> {
  const quote = currentQuote();
  const photo = currentPhoto();
  if (!quote || !photo || isTurning()) return;
  try {
    const blob = await draw(quote, photo);
    file = new File([blob], 'mindful-moment.jpg', { type: 'image/jpeg' });
    URL.revokeObjectURL(image.src);
    image.src = URL.createObjectURL(blob);
    image.alt = quote[0];
    saveLink.href = image.src;
    shareButton.hidden = !('canShare' in navigator && navigator.canShare({ files: [file] }));
    dialog.showModal();
  } catch {
    toast('The picture didn’t work this time. Please try again.');
  }
}

async function share(): Promise<void> {
  if (!file) return;
  try {
    await navigator.share({ files: [file] });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') return; // They changed their mind.
    toast('Sharing isn’t available here. Press and hold the picture instead.');
  }
}

export function setUpPicture(): void {
  byId('picture', HTMLButtonElement).addEventListener('click', () => void open());
  shareButton.addEventListener('click', () => void share());
}
