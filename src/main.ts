import './styles/index.css';
import { dayKey } from './core/dates';
import { onSaveFailure, state } from './core/store';
import { changePhoto } from './features/backdrop';
import { setUpBreathing } from './features/breathing';
import { setUpKeeping } from './features/keeping';
import { ask, setUpMoment } from './features/moment';
import { setUpMusic } from './features/music';
import { setUpPicture } from './features/picture';
import { setUpYourMoments } from './features/your-moments';
import { openDialog, setUpDialogs } from './ui/dialogs';
import { toast } from './ui/toast';

onSaveFailure(() =>
  toast('This browser won’t let me save. Your moments will be gone when you close the page.'),
);

setUpDialogs();
setUpKeeping();
setUpYourMoments();
setUpBreathing();
setUpPicture();
setUpMusic();
setUpMoment();
void changePhoto();

// Left open overnight: a new day starts with the question and a new photo.
document.addEventListener('visibilitychange', () => {
  if (document.hidden || openDialog() || !state.day || state.day === dayKey()) return;
  ask();
  void changePhoto();
});

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(() => {
    // No offline use here. Everything else works.
  });
}
