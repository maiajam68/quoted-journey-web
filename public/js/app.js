import { QUOTES } from './quotes.js';

const $ = id => document.getElementById(id);
const body = document.body;

const NEEDS = {
  calm: ['Calm', 'when it’s all a bit much'],
  courage: ['Courage', 'before something hard'],
  kindness: ['Kindness', 'for you or someone else'],
  perspective: ['Perspective', 'to see it differently'],
  hope: ['Hope', 'for what comes next'],
};

// ink: which words read best on the photo. busy: needs a stronger veil behind the words. x: what to keep in view on a narrow phone.
const PHOTOS = [
  { name: 'aurora', ink: 'light', x: 30 }, { name: 'beach', ink: 'dark', x: 35 },
  { name: 'clouds', ink: 'dark', x: 30 }, { name: 'cosmos', ink: 'dark', x: 46, busy: true },
  { name: 'above', ink: 'dark', x: 40 }, { name: 'moon', ink: 'light', x: 50 },
  { name: 'milkyway', ink: 'light', x: 48 }, { name: 'fuji', ink: 'light', x: 52 },
  { name: 'pines', ink: 'light', x: 48 }, { name: 'peaks', ink: 'dark', x: 4, busy: true },
];

/* ---------- what this device remembers ---------- */
const STORE = 'mindful-moments-v1';
const state = { need: null, day: '', kept: [], own: [] };
try { Object.assign(state, JSON.parse(localStorage.getItem(STORE)) || {}); } catch { /* start fresh */ }
let warned = false;
const save = () => {
  try { localStorage.setItem(STORE, JSON.stringify(state)); }
  catch { if (!warned) { warned = true; toast('This browser won’t let me save. Your moments will be gone when you close the page.'); } }
};
const today = () => new Date().toLocaleDateString('en-CA');

/* ---------- small helpers ---------- */
// Goes through everything once, in random order, before anything repeats.
const shuffled = list => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
const bags = {};
const draw = (key, list, notThis) => {
  if (!bags[key]?.length) bags[key] = shuffled(list);
  if (bags[key].length > 1 && same(bags[key].at(-1), notThis)) bags[key].unshift(bags[key].pop());
  return bags[key].pop();
};
const same = (a, b) => a && b && (a.name ?? a[0]) === (b.name ?? b[0]);

let toastTimer;
function toast(message, undo) {
  $('toast').textContent = message;
  if (undo) {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = 'Undo';
    b.onclick = () => { undo(); $('toast').classList.remove('on'); };
    $('toast').append(b);
  }
  // A message has to sit inside an open dialog to be seen above it.
  (document.querySelector('dialog[open]') || body).append($('toast'));
  $('toast').classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('toast').classList.remove('on'), undo ? 6000 : 3200);
}

/* ---------- random photo ---------- */
const layers = [...document.querySelectorAll('.photo')];
let photo, front = 0, photoTurn = 0;
const load = name => { const im = new Image(); im.src = `photos/${name}.webp`; return im.decode().then(() => im); };
let upcoming;
async function changePhoto() {
  const turn = ++photoTurn, pick = upcoming || draw('photo', PHOTOS, photo);
  upcoming = null;
  try { await load(pick.name); } catch { return; }          // offline: keep the one we have
  if (turn !== photoTurn) return;
  photo = pick;
  front = 1 - front;
  layers[front].style.backgroundImage = `url(photos/${pick.name}.webp)`;
  layers[front].style.backgroundPosition = `${pick.x}% 50%`;
  layers[front].classList.add('on');
  layers[1 - front].classList.remove('on');
  body.classList.toggle('onlight', pick.ink === 'dark');
  body.classList.toggle('busy', !!pick.busy);
  upcoming = draw('photo', PHOTOS, pick);
  load(upcoming.name).catch(() => {});
}

/* ---------- the moment ---------- */
let current = null, past = [], ahead = [], busy = false;
const listFor = need => need === 'own' ? state.own : QUOTES[need];

function showQuote(q) {
  current = q;
  const [text, by] = q;
  $('quote').querySelector('blockquote').textContent = text;
  $('quote').querySelector('blockquote').classList.toggle('long', text.length > 95);
  $('quote').querySelector('figcaption').textContent = by || '';
  paintKeep();
}
async function goTo(q) {
  if (busy) return;
  busy = true;
  $('quote').classList.add('away');
  changePhoto();
  await new Promise(r => setTimeout(r, 460));
  showQuote(q);
  $('quote').classList.remove('away');
  busy = false;
}
function next() {
  if (busy) return;
  if (current) past.push(current);
  goTo(ahead.pop() || draw(state.need, listFor(state.need), current));
}
function back() {
  if (busy || !past.length) return;
  ahead.push(current);
  goTo(past.pop());
}

// The first line of the day for each need stays the same all day.
function lineOfTheDay(need) {
  const list = listFor(need), key = today() + need;
  let h = 7; for (const c of key) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return list[h % list.length];
}
function choose(need, quote) {
  if (busy) return;
  const fresh = $('moment').hidden;
  state.need = need; state.day = today(); save();
  past = []; ahead = [];
  paintTabs();
  body.classList.remove('asking');
  $('ask').hidden = true; $('moment').hidden = false;
  const q = quote || (current && !fresh ? draw(need, listFor(need), current) : lineOfTheDay(need));
  fresh ? showQuote(q) : goTo(q);
  $('tabs').querySelector('[aria-current=true]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
}
function ask() {
  if (!$('breath').hidden) stopBreath();
  current = null;
  $('moment').hidden = true; $('ask').hidden = false;
  body.classList.add('asking');
}

function paintNeeds() {
  $('needs').innerHTML = Object.entries(NEEDS).map(([k, [name, when]]) => `<button type="button" data-need="${k}">${name}<span>${when}</span></button>`).join('')
    + '<button type="button" data-need="any">I’m not sure. Surprise me</button>';
}
function paintTabs() {
  const tabs = Object.entries(NEEDS).map(([k, [name]]) => [k, name]);
  if (state.own.length) tabs.push(['own', 'My words']);
  $('tabs').innerHTML = tabs.map(([k, name]) => `<button type="button" data-need="${k}"${k === state.need ? ' aria-current="true"' : ''}>${name}</button>`).join('');
}
const fromButton = e => {
  const need = e.target.closest('[data-need]')?.dataset.need;
  if (!need) return;
  choose(need === 'any' ? shuffled(Object.keys(NEEDS))[0] : need);
};
$('needs').onclick = fromButton;
$('tabs').onclick = fromButton;
$('home').onclick = ask;
$('next').onclick = next;

// Tap the words for the next one, or swipe either way.
let down = null, swiped = false;
$('quote').addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY }; swiped = false; });
$('quote').addEventListener('pointerup', e => {
  if (!down) return;
  const dx = e.clientX - down.x, dy = e.clientY - down.y;
  down = null;
  if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) { swiped = true; dx < 0 ? next() : back(); }
});
$('quote').addEventListener('pointercancel', () => { down = null; });
$('quote').addEventListener('click', () => { if (!swiped) next(); swiped = false; });
addEventListener('keydown', e => {
  if (document.querySelector('dialog[open]') || e.metaKey || e.ctrlKey || e.altKey) return;
  if (!$('breath').hidden) { if (e.key === 'Escape') stopBreath(); return; }
  if ($('moment').hidden) return;
  if (e.key === 'ArrowRight') next();
  if (e.key === 'ArrowLeft') back();
});

/* ---------- five slow breaths: in for 4 seconds, out for 6 ---------- */
let breathing = 0, lock = null;
const BREATHS = 5, IN = 4000, OUT = 6000;
const cue = text => { $('cue').textContent = text; };
async function startBreath() {
  if (busy) return;
  const run = ++breathing, orb = $('orb').firstElementChild;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const wait = ms => new Promise((ok, no) => setTimeout(() => run === breathing ? ok() : no(), ms));
  const grow = (from, to, ms) => { if (!calm) orb.animate([{ transform: `scale(${from})` }, { transform: `scale(${to})` }], { duration: ms, easing: 'cubic-bezier(.4,0,.5,1)', fill: 'forwards' }); };
  $('moment').hidden = true; $('breath').hidden = false;
  orb.getAnimations().forEach(a => a.cancel());
  navigator.wakeLock?.request('screen').then(l => { run === breathing ? lock = l : l.release(); }).catch(() => {});
  $('stop').focus({ preventScroll: true });
  try {
    cue('Get comfortable'); $('left').textContent = 'Five slow breaths, about a minute';
    await wait(3000);
    for (let i = 0; i < BREATHS; i++) {
      $('left').textContent = i === BREATHS - 1 ? 'Last one' : `${BREATHS - i} breaths to go`;
      cue('Breathe in'); grow(.42, 1, IN); await wait(IN);
      cue('Breathe out'); grow(1, .42, OUT); await wait(OUT);
    }
    cue('Now read it again'); $('left').textContent = '';
    await wait(2200);
    stopBreath();
  } catch { /* stopped early, which is fine */ }
}
function stopBreath() {
  breathing++;
  lock?.release().catch(() => {}); lock = null;
  $('breath').hidden = true;
  if (current) { $('moment').hidden = false; $('breathe').focus({ preventScroll: true }); }
}
$('breathe').onclick = startBreath;
$('stop').onclick = stopBreath;

/* ---------- keep and write ---------- */
const find = text => state.kept.find(k => k.text === text);
const paintKeep = () => {
  const on = !!(current && find(current[0]));
  $('keep').setAttribute('aria-pressed', on);
  $('keep').querySelector('b').textContent = on ? 'Kept' : 'Keep';
};
function keepCurrent() {
  let item = find(current[0]);
  if (!item) { item = { text: current[0], by: current[1] || '', need: state.need, at: Date.now(), note: '' }; state.kept.unshift(item); }
  return item;
}
function removeKept(item) {
  const i = state.kept.indexOf(item);
  if (i < 0) return;
  state.kept.splice(i, 1);
  save(); paintKeep(); paintKept();
  toast(item.note ? 'Removed, with your note.' : 'Removed.', () => { state.kept.splice(i, 0, item); save(); paintKeep(); paintKept(); });
}
$('keep').onclick = () => {
  const item = find(current[0]);
  if (item) return removeKept(item);
  keepCurrent(); save(); paintKeep();
  toast('Kept in Your moments.');
};

let writing = null;
function openNote(q) {
  writing = q;
  $('noteQuote').textContent = q[0];
  $('note').value = find(q[0])?.note || '';
  $('noteBox').showModal();
}
$('write').onclick = () => openNote(current);
$('note').addEventListener('input', () => {
  const note = $('note').value;
  let item = find(writing[0]);
  if (!item) {
    if (!note.trim()) return;
    item = { text: writing[0], by: writing[1] || '', need: state.need, at: Date.now(), note: '' };
    state.kept.unshift(item);
  }
  item.note = note;
  save(); paintKeep();
});
$('noteBox').addEventListener('close', () => { if ($('keptBox').open) paintKept(); });

/* ---------- your moments ---------- */
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
const day = t => {
  const d = new Date(t), now = new Date();
  if (d.toDateString() === now.toDateString()) return 'Today';
  return d.toLocaleDateString(undefined, { day: 'numeric', month: 'long', ...(d.getFullYear() !== now.getFullYear() && { year: 'numeric' }) });
};
function paintKept() {
  const box = $('kept');
  box.replaceChildren();
  const inKept = new Set(state.kept.map(k => k.text));
  const rows = [
    ...state.own.filter(q => !inKept.has(q[0])).map(q => ({ text: q[0], by: q[1], own: q, need: 'own' })),
    ...state.kept,
  ];
  if (!rows.length) box.append(el('li', 'none', 'Nothing here yet. Tap Keep on a line you like, or add your own above.'));
  for (const item of rows) {
    const li = el('li'), words = el('button', 'words', item.text), row = el('div', 'row'), tools = el('span');
    words.type = 'button';
    if (item.by) words.append(document.createElement('br'), el('span', '', item.by));
    words.onclick = () => {
      $('keptBox').close();
      const q = [item.text, item.by], need = item.need === 'own' && !state.own.length ? 'calm' : item.need || 'calm';
      if (!$('breath').hidden) stopBreath();
      choose(need, q);
    };
    li.append(words);
    if (item.note?.trim()) li.append(el('p', 'said', item.note));
    const write = el('button', '', item.note?.trim() ? 'Edit note' : 'Write'), remove = el('button', '', 'Remove');
    write.type = remove.type = 'button';
    write.onclick = () => openNote([item.text, item.by]);
    remove.onclick = () => item.own ? removeOwn(item.own) : removeKept(item);
    tools.append(write, remove);
    row.append(el('span', '', item.own ? 'My words' : day(item.at)), tools);
    li.append(row);
    box.append(li);
  }
}
function ownChanged() {
  delete bags.own;
  save(); paintKept();
  if (!state.own.length && state.need === 'own') { state.need = 'calm'; save(); }
  paintTabs();
}
function removeOwn(q) {
  const i = state.own.indexOf(q);
  state.own.splice(i, 1); ownChanged();
  toast('Removed.', () => { state.own.splice(i, 0, q); ownChanged(); });
}
$('own').onsubmit = e => {
  e.preventDefault();
  const text = $('ownText').value.trim().replace(/\s+/g, ' ');
  if (!text) { $('ownText').focus(); return; }
  if (state.own.some(q => q[0] === text)) return toast('You’ve already added that one.');
  state.own.unshift([text, $('ownBy').value.trim()]);
  $('own').reset(); ownChanged();
  toast('Added. You’ll find it under My words.');
};
$('openKept').onclick = () => { paintKept(); $('keptBox').showModal(); $('keptBox').scrollTop = 0; };

for (const d of document.querySelectorAll('dialog')) {
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) d.close(); });
  d.addEventListener('close', () => { if (d.contains($('toast'))) body.append($('toast')); });
}

/* ---------- a picture to save or send ---------- */
let picFile = null, picURL = '';
async function makePicture() {
  const W = 1080, H = 1350, c = document.createElement('canvas'), x = c.getContext('2d');
  c.width = W; c.height = H;
  const im = await load(photo.name), k = Math.max(W / im.width, H / im.height);
  x.drawImage(im, (W - im.width * k) * photo.x / 100, (H - im.height * k) / 2, im.width * k, im.height * k);
  const dark = photo.ink === 'dark';
  x.fillStyle = dark ? `rgba(255,255,255,${photo.busy ? .52 : .34})` : 'rgba(12,20,34,.32)'; x.fillRect(0, 0, W, H);
  x.fillStyle = dark ? '#152a38' : '#fff';
  const [text, by] = current;
  let size = 88, lines;
  const wrap = () => {
    x.font = `400 ${size}px Newsreader`;
    lines = []; let line = '';
    for (const word of text.split(' ')) {
      if (line && x.measureText(line + ' ' + word).width > W - 200) { lines.push(line); line = word; } else line = line ? line + ' ' + word : word;
    }
    lines.push(line);
  };
  await document.fonts.load('400 88px Newsreader');
  do wrap(); while ((lines.length * size * 1.17 > 850 || lines.some(l => x.measureText(l).width > W - 160)) && (size -= 4) > 34);
  let y = (H - lines.length * size * 1.17 - (by ? 80 : 0)) / 2 + size * .86;
  for (const l of lines) { x.fillText(l, 100, y); y += size * 1.17; }
  if (by) { x.font = '400 38px Newsreader'; x.fillText(by, 100, y + 22); }
  x.font = '400 28px Newsreader'; x.globalAlpha = .85; x.fillText('Mindful Moments', 100, H - 80);
  return new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(), 'image/jpeg', .92));
}
$('picture').onclick = async () => {
  if (busy || !photo) return;
  try {
    const blob = await makePicture();
    URL.revokeObjectURL(picURL);
    picURL = URL.createObjectURL(blob);
    picFile = new File([blob], 'mindful-moment.jpg', { type: 'image/jpeg' });
    $('pic').src = picURL; $('pic').alt = current[0];
    $('savePic').href = picURL;
    $('sharePic').hidden = !navigator.canShare?.({ files: [picFile] });
    $('picBox').showModal();
  } catch { toast('The picture didn’t work this time. Please try again.'); }
};
$('sharePic').onclick = () => navigator.share({ files: [picFile] }).catch(e => { if (e.name !== 'AbortError') toast('Sharing isn’t available here. Press and hold the picture instead.'); });

/* ---------- music ---------- */
$('song').volume = .5;
$('music').onclick = () => {
  if ($('song').paused) $('song').play().catch(() => toast('The music couldn’t play.'));
  else $('song').pause();
};
for (const type of ['play', 'pause']) $('song').addEventListener(type, () => $('music').setAttribute('aria-pressed', !$('song').paused));

/* ---------- start ---------- */
paintNeeds();
changePhoto();
// Ask once a day. Coming back later the same day goes straight to the words.
const known = state.need && listFor(state.need)?.length;
if (known && state.day === today()) choose(state.need);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && state.day && state.day !== today() && !document.querySelector('dialog[open]')) { ask(); changePhoto(); }
});
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
