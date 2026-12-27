import { byId } from '../ui/dom';
import { toast } from '../ui/toast';

/** Background music. Only ever starts from a tap. */
export function setUpMusic(): void {
  const song = byId('song', HTMLAudioElement);
  const button = byId('music', HTMLButtonElement);
  song.volume = 0.5;
  button.addEventListener('click', () => {
    if (song.paused) song.play().catch(() => toast('The music couldn’t play.'));
    else song.pause();
  });
  const paint = (): void => button.setAttribute('aria-pressed', String(!song.paused));
  song.addEventListener('play', paint);
  song.addEventListener('pause', paint);
}
