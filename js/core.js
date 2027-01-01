// Wspólny rdzeń: zapis danych, postępy, powtórki, wymowa, nawigacja, okna.
import { VERBS, KITCHEN, OTHER_WORDS, GROUPS } from './data/learn.js';
import { REGIONS } from './data/regions.js';

/* ---------- pomocnicze ---------- */
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'html') el.innerHTML = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...kids.flat().filter((x) => x != null && x !== false));
  return el;
}
let random = Math.random;
export const rnd = (n) => Math.floor(random() * n);
export function withSeed(text, fn) {
  let s = [...text].reduce((a, c) => (Math.imul(a, 31) + c.charCodeAt(0)) | 0, 7);
  random = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  try { return fn(); } finally { random = Math.random; }
}
export function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
export const sample = (list, n) => shuffle(list).slice(0, n);
export const plural = (n, one, few, many) => {
  if (n === 1) return one;
  const d = n % 10, t = n % 100;
  return d >= 2 && d <= 4 && (t < 12 || t > 14) ? few : many;
};
export const sentences = (t) => (t.match(/[^.!?]+[.!?]+/g) || [t]).map((s) => s.trim());
export const dayKey = (offset = 0) => {
  const d = new Date(); d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

/* ---------- zapis ---------- */
const memory = {};
export function load(key, fallback) {
  try { const v = localStorage.getItem(key); if (v != null) return JSON.parse(v) ?? fallback; } catch { /* brak dostępu lub stary format */ }
  return key in memory ? memory[key] : fallback;
}
export function save(key, value) {
  memory[key] = value;
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* zostaje w pamięci karty */ }
}
export const KEYS = ['bellaProgress', 'bellaFlashcardStats', 'bellaScores', 'bellaMyWords', 'bellaDarkMode', 'bellaCurrentPlayer'];

/* ---------- postępy ---------- */
export function progress() {
  const p = load('bellaProgress', {});
  return { viewedRecipes: [], correctAnswers: 0, totalAnswers: 0, gamesPlayed: 0, wordsLearned: [], cooked: [], favorites: [], regions: {}, lessons: {}, days: {}, daily: {}, best: {}, badges: [], ...p };
}
export function update(fn) { const p = progress(); fn(p); save('bellaProgress', p); checkBadges(); return p; }
const touchDay = (p) => { p.days[dayKey()] = (p.days[dayKey()] || 0) + 1; };
export function streak(p = progress()) {
  let n = 0, i = p.days[dayKey()] ? 0 : -1;
  while (p.days[dayKey(i)]) { n++; i--; }
  return n;
}
export const toggleIn = (field, id) => update((p) => { const i = p[field].indexOf(id); if (i < 0) p[field].push(id); else p[field].splice(i, 1); });

/* ---------- powtórki: pięć słoików ---------- */
const WAIT = [0, 1, 2, 4, 9, 21]; // dni do powtórki dla słoika 1..5
export const stats = () => load('bellaFlashcardStats', {});
export function wordState(it, all = stats()) {
  const s = all[it];
  if (!s) return { box: 0, due: '', right: 0, wrong: 0 };
  return { right: 0, wrong: 0, due: '', box: s.right > s.wrong ? 2 : 1, ...s };
}
export const isDue = (it, all) => { const s = wordState(it, all); return s.box > 0 && s.due <= dayKey(); };
// grade: 'bad' | 'hard' | 'good'
export function gradeWord(it, grade) {
  const all = stats(), s = wordState(it, all);
  if (grade === 'bad') { s.wrong++; s.box = 1; s.due = dayKey(); }
  else {
    s.right++;
    // awans najwyżej raz na termin, żeby klikanie w kółko nie zastąpiło powtórek
    if (s.box === 0 || s.due <= dayKey()) { s.box = grade === 'hard' ? Math.max(1, s.box) : Math.min(5, s.box + 1); s.due = dayKey(WAIT[grade === 'hard' ? 1 : s.box]); }
  }
  all[it] = s; save('bellaFlashcardStats', all);
}
export function recordAnswer(ok, word) {
  if (word) gradeWord(word, ok ? 'good' : 'bad');
  update((p) => { p.totalAnswers++; touchDay(p); if (ok) { p.correctAnswers++; if (word && !p.wordsLearned.includes(word)) p.wordsLearned.push(word); } });
}
export function recordGame(id, score) {
  let record = false;
  update((p) => { p.gamesPlayed++; touchDay(p); if (score > (p.best[id] ?? 0)) { record = id in p.best; p.best[id] = score; } });
  return record;
}

/* ---------- gracze ---------- */
export const scores = () => load('bellaScores', {});
export function currentPlayer() {
  // starsze wersje zapisywały nick jako zwykły tekst, nie JSON
  let name = load('bellaCurrentPlayer', null);
  if (name == null) { try { name = localStorage.getItem('bellaCurrentPlayer'); } catch { /* brak dostępu */ } }
  return name ? String(name) : Object.keys(scores())[0] || null;
}
export function setPlayer(name) { const s = scores(); if (!(name in s)) { s[name] = 0; save('bellaScores', s); } save('bellaCurrentPlayer', name); }
export function addPoints(n) { if (!n) return; if (!currentPlayer()) setPlayer('Gracz 1'); const s = scores(), c = currentPlayer(); s[c] = (s[c] || 0) + n; save('bellaScores', s); }

/* ---------- dane ---------- */
let cache;
export async function getRecipes() {
  if (!cache) {
    const r = await fetch('data/recipes.json');
    if (!r.ok) throw new Error(`recipes.json: ${r.status}`);
    cache = await r.json();
    migrateOldWords(cache);
  }
  return cache;
}
// Stara wersja zapisywała część poznanych słów bez statystyk, czasem po polsku.
function migrateOldWords(recipes) {
  const all = stats(), voc = vocabulary(recipes); let changed = false;
  for (const x of progress().wordsLearned) {
    const hits = voc.filter((w) => w.it === x || w.pl === x);
    if (!hits.length || hits.some((w) => all[w.it])) continue;
    all[hits[0].it] = { right: 1, wrong: 0, box: 1, due: '' }; changed = true;
  }
  if (changed) save('bellaFlashcardStats', all);
}
export const regionById = (id) => REGIONS.find((r) => r.id === id);
const groupOf = {};
for (const [g, list] of Object.entries(GROUPS)) { const [single, ...multi] = list.split('|'); [...single.split(' '), ...multi].forEach((w) => { groupOf[w] = g; }); }
export const DECKS = [...Object.keys(GROUPS), 'Czynności w kuchni', 'Naczynia i miary', 'Moje słówka'];
export function vocabulary(recipes) {
  const map = new Map();
  const add = (it, pl, group) => { if (!map.has(it)) map.set(it, { it, pl, group }); };
  recipes.forEach((r) => r.ingredients.forEach((i) => { if (!i.it.includes('(')) add(i.it, i.pl, groupOf[i.it] || 'Mięso i ryby'); }));
  Object.entries(VERBS).forEach(([it, pl]) => add(it, pl, 'Czynności w kuchni'));
  Object.entries(KITCHEN).forEach(([it, pl]) => add(it, pl, 'Naczynia i miary'));
  load('bellaMyWords', []).forEach((w) => add(w.it, w.pl, 'Moje słówka'));
  return [...map.values()];
}
// Słowa identyczne w obu językach (np. ravioli) nie nadają się na pytania.
export const quizzable = (words) => words.filter((w) => w.it.toLowerCase() !== w.pl.toLowerCase() && !w.pl.toLowerCase().startsWith(w.it.toLowerCase()));

/* ---------- wymowa ---------- */
const synth = window.speechSynthesis;
let voices = [];
const readVoices = () => { voices = synth ? synth.getVoices().filter((v) => v.lang.toLowerCase().replace('_', '-').startsWith('it')) : []; };
if (synth) { readVoices(); synth.addEventListener?.('voiceschanged', readVoices); }
// ostrzeżenie o braku głosu najwyżej raz na wizytę
const noVoice = (msg) => { try { if (sessionStorage.getItem('bellaNoVoice')) return; sessionStorage.setItem('bellaNoVoice', '1'); } catch { /* trudno */ } toast(msg); };
export const canSpeak = () => voices.length > 0;
export function speak(text, rate = 0.9) {
  if (!synth) { noVoice('Ta przeglądarka nie czyta na głos. Spróbuj w Chrome, Edge lub Safari.'); return; }
  readVoices();
  if (!voices.length) noVoice('Nie widzę włoskiego głosu na tym urządzeniu. Dodasz go w ustawieniach języka systemu.');
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'it-IT'; u.rate = rate;
  const order = ['Siri', 'Enhanced', 'Natural', 'Federica', 'Alice', 'Google', 'Luca'];
  u.voice = [...voices].sort((a, b) => { const i = (v) => { const k = order.findIndex((n) => v.name.includes(n)); return k < 0 ? 99 : k; }; return i(a) - i(b); })[0] || null;
  synth.cancel(); setTimeout(() => synth.speak(u), 40);
}
export const ICON = {
  sound: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20S4 15 4 9.3A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 8 2.3C20 15 12 20 12 20z" fill="currentColor"/></svg>',
  close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg>',
  clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13" r="8" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 9v4l3 2M9 2h6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
};
export const soundBtn = (text, cls = '') => h('button', { class: `sound ${cls}`, type: 'button', 'aria-label': `Posłuchaj: ${text}`, html: ICON.sound, onclick: (e) => { e.stopPropagation(); e.preventDefault(); speak(text); } });

/* ---------- klikalne słowa w zdaniach ---------- */
const GLOSS = { ...OTHER_WORDS, ...KITCHEN, ...VERBS };
export function glossed(text, recipe) {
  const local = {};
  recipe?.ingredients.forEach((i) => { if (!i.it.includes(' ')) local[i.it.toLowerCase()] = i.pl; });
  const p = h('span', { lang: 'it' });
  for (const part of text.split(/([\p{L}]+)/u)) {
    const pl = local[part.toLowerCase()] || (Object.hasOwn(GLOSS, part.toLowerCase()) && GLOSS[part.toLowerCase()]);
    if (pl) p.append(h('button', { type: 'button', class: 'gloss', onclick: (e) => { e.stopPropagation(); showWord(e.currentTarget, part.toLowerCase(), pl); } }, part));
    else p.append(part);
  }
  return p;
}
let pop;
function showWord(anchor, it, pl) {
  pop?.remove();
  speak(it);
  const mine = load('bellaMyWords', []);
  const known = mine.some((w) => w.it === it) || VERBS[it] || KITCHEN[it] || (cache || []).some((r) => r.ingredients.some((i) => i.it.toLowerCase() === it));
  const addBtn = known ? h('span', { class: 'quiet' }, 'Jest już w fiszkach') : h('button', { class: 'btn small', type: 'button', onclick: () => { save('bellaMyWords', [...load('bellaMyWords', []), { it, pl }]); toast(`Dodano „${it}” do twoich słówek`); pop.remove(); anchor.focus(); } }, 'Dodaj do fiszek');
  pop = h('div', { class: 'wordpop', role: 'status' }, h('div', { class: 'wordpop-head' }, h('b', { lang: 'it' }, it), soundBtn(it)), h('div', { lang: 'pl' }, pl), addBtn);
  anchor.after(pop); // zaraz po słowie, żeby dało się tam dojść klawiaturą
  const r = anchor.getBoundingClientRect(), w = pop.offsetWidth, ht = pop.offsetHeight;
  pop.style.left = `${Math.max(8, Math.min(innerWidth - w - 8, r.left))}px`;
  pop.style.top = `${r.bottom + ht + 12 > innerHeight ? r.top - ht - 8 : r.bottom + 8}px`;
}
document.addEventListener('click', (e) => { if (pop && !pop.contains(e.target)) pop.remove(); });
document.addEventListener('scroll', () => pop?.remove(), true);

/* ---------- komunikaty i okno zadania ---------- */
export function toast(text) {
  const host = $$('dialog[open]').at(-1) || document.body; // okno na wierzchu
  $('.toast')?.remove();
  const t = h('div', { class: 'toast', role: 'status' }, text);
  host.append(t); setTimeout(() => t.remove(), 4200);
}
// Po przerysowaniu listy przywraca fokus na element stojący w tym samym miejscu.
export function keepFocus() {
  const el = document.activeElement, host = el?.parentElement?.closest('[id]');
  const all = () => [...host.querySelectorAll('a,button')], i = host ? all().indexOf(el) : -1;
  return () => { if (i >= 0 && !el.isConnected && host.isConnected) all()[i]?.focus({ preventScroll: true }); };
}
// Pełnoekranowe okno na gry, lekcje i przepisy.
export function openStage(title, { onClose, wide } = {}) {
  const refocus = keepFocus();
  const body = h('div', { class: 'stage-body' });
  const head = h('h2', { class: 'stage-title', tabindex: '-1', autofocus: '' }, title);
  const dlg = h('dialog', { class: `stage${wide ? ' wide' : ''}`, 'aria-label': title },
    h('div', { class: 'stage-bar' }, head, h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Zamknij', html: ICON.close, onclick: () => dlg.close() })), body);
  dlg.addEventListener('close', () => { synth?.cancel(); body.dispatchEvent(new Event('stage-close')); dlg.remove(); if (!$('dialog[open]')) document.body.classList.remove('locked'); onClose?.(); refocus(); });
  document.body.append(dlg); document.body.classList.add('locked'); dlg.showModal();
  return { body, close: () => dlg.close(), setTitle: (t) => { head.textContent = t; } };
}

/* ---------- odznaki ---------- */
export const BADGES = [
  ['primo', 'Pierwszy kęs', 'Odpowiedz na pierwsze pytanie', (p) => p.totalAnswers >= 1],
  ['fame', 'Wilczy apetyt', 'Obejrzyj 10 przepisów', (p) => p.viewedRecipes.length >= 10],
  ['cuoco', 'Kucharz domowy', 'Ugotuj 3 dania', (p) => p.cooked.length >= 3],
  ['chef', 'Szef kuchni', 'Ugotuj 15 dań', (p) => p.cooked.length >= 15],
  ['parole', 'Sto słów', 'Odpowiedz poprawnie na 100 różnych słówek', (p) => p.wordsLearned.length >= 100],
  ['settimana', 'Cały tydzień', 'Ucz się 7 dni z rzędu', (p) => streak(p) >= 7],
  ['viaggio', 'W drodze', 'Zdobądź 5 regionów', (p) => Object.keys(p.regions).length >= 5],
  ['italia', 'Cały but', 'Zdobądź wszystkie 20 regionów', (p) => Object.keys(p.regions).length >= 20],
  ['grammatica', 'Bez błędu', 'Ukończ wszystkie 8 lekcji', (p) => Object.keys(p.lessons).length >= 8],
  ['gioco', 'Gracz', 'Rozegraj 20 gier', (p) => p.gamesPlayed >= 20],
];
function checkBadges() {
  const p = progress(), fresh = BADGES.filter(([id, , , ok]) => !p.badges.includes(id) && ok(p));
  if (!fresh.length) return;
  p.badges.push(...fresh.map((b) => b[0])); save('bellaProgress', p);
  setTimeout(() => toast(`Nowa odznaka: ${fresh.map((b) => b[1]).join(', ')}`), 300);
}

/* ---------- nawigacja, motyw, offline ---------- */
const PAGES = [['index.html', 'Podróż'], ['recipes.html', 'Przepisy'], ['flashcards.html', 'Nauka'], ['game.html', 'Gry'], ['progress.html', 'Postępy']];
function shell() {
  const here = location.pathname.split('/').pop() || 'index.html';
  const isDark = () => document.documentElement.classList.contains('dark');
  const themeBtn = h('button', { class: 'theme', type: 'button', onclick: () => { document.documentElement.classList.toggle('dark'); save('bellaDarkMode', isDark()); label(); } });
  const label = () => { themeBtn.textContent = isDark() ? 'Jasno' : 'Ciemno'; themeBtn.setAttribute('aria-label', isDark() ? 'Włącz jasny motyw' : 'Włącz ciemny motyw'); };
  label();
  $('#nav').append(
    h('a', { class: 'brand', href: 'index.html' }, 'Bella Cucina'),
    h('nav', { 'aria-label': 'Główna nawigacja' }, PAGES.map(([u, t]) => h('a', { href: u, 'aria-current': u === here ? 'page' : null }, t))), themeBtn);
  $('#foot').append(h('p', {}, 'Bella Cucina: włoski od kuchni. Postępy zapisują się tylko na tym urządzeniu.'),
    h('p', { html: 'Mapa: <a href="https://github.com/VictorCazanave/svg-maps">svg-maps</a>, Victor Cazanave, CC BY 4.0. Kroje: Shrikhand i Alegreya Sans, licencja OFL.' }));
  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
}
shell();
export function fail(el, err) {
  console.error(err);
  el.replaceChildren(h('p', { class: 'notice' }, 'Nie udało się wczytać przepisów. Sprawdź połączenie i odśwież stronę. Jeśli otwierasz plik z dysku, uruchom go przez lokalny serwer.'));
}
