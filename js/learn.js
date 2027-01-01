import { $, h, keepFocus, getRecipes, fail, progress, update, stats, wordState, isDue, gradeWord, recordAnswer, vocabulary, quizzable, DECKS, sample, shuffle, speak, soundBtn, openStage, save, load, plural, ICON } from './core.js';
import { LESSONS, PHRASES } from './data/learn.js';
import { Q, runQuiz, endCard } from './quiz.js';

let recipes, deckPick = '', dirPick = 'it';
const TABS = [['fiszki', 'Fiszki', cards], ['lekcje', 'Lekcje', lessons], ['zwroty', 'Zwroty', phrases], ['slownik', 'Słownik', dictionary]];
function route() {
  const refocus = keepFocus();
  const id = location.hash.slice(1), tab = TABS.find((t) => t[0] === id) || TABS[0];
  $('#tabs').replaceChildren(...TABS.map(([k, t]) => h('button', { type: 'button', role: 'tab', id: `tab-${k}`, 'aria-controls': 'panel', 'aria-selected': String(k === tab[0]), onclick: () => { location.hash = k; } }, t)));
  $('#panel').setAttribute('aria-labelledby', `tab-${tab[0]}`);
  $('#panel').replaceChildren(...[tab[2]()].flat());
  refocus();
}
const words = () => vocabulary(recipes);

/* ---------- fiszki ---------- */
function cards() {
  const all = stats(), list = words(), due = list.filter((w) => isDue(w.it, all)), fresh = list.filter((w) => !wordState(w.it, all).box);
  const deck = h('select', { id: 'deck' }, h('option', { value: '' }, 'wszystkie tematy'), DECKS.map((d) => { const n = list.filter((w) => w.group === d).length; return n ? h('option', { value: d }, `${d} (${n})`) : null; }).filter(Boolean));
  const dir = h('select', { id: 'dir' }, h('option', { value: 'it' }, 'z włoskiego na polski'), h('option', { value: 'pl' }, 'z polskiego na włoski'));
  deck.value = deckPick; if (deck.selectedIndex < 0) deck.value = ''; dir.value = dirPick;
  deck.addEventListener('change', () => { deckPick = deck.value; }); dir.addEventListener('change', () => { dirPick = dir.value; });
  const from = (src) => src.filter((w) => !deck.value || w.group === deck.value);
  const go = (src, title, n = 15) => { const s = from(src); if (!s.length) { info.textContent = 'W tym temacie nie ma teraz takich słówek. Wybierz inny temat.'; return; } session(title, sample(s, n), dir.value); };
  const info = h('p', { class: 'quiet', role: 'status' });
  return [h('p', { class: 'lead' }, 'Słowo, które umiesz, wraca coraz rzadziej: po 1, 2, 4, 9 i 21 dniach. Słowo, którego nie pamiętasz, wraca od razu.'),
    h('div', { class: 'filters' }, h('label', { class: 'grow' }, h('span', {}, 'Temat'), deck), h('label', { class: 'grow' }, h('span', {}, 'Kierunek'), dir)),
    h('div', { class: 'row' }, h('button', { class: `btn${due.length ? '' : ' ghost'}`, type: 'button', disabled: !due.length, onclick: () => go(due, 'Powtórka', 30) }, due.length ? `Powtórz ${due.length} ${plural(due.length, 'słówko', 'słówka', 'słówek')}` : 'Nic do powtórki'),
      h('button', { class: `btn${due.length ? ' ghost' : ''}`, type: 'button', onclick: () => go(fresh, 'Nowe słówka', 10) }, 'Naucz się 10 nowych'),
      h('button', { class: 'btn ghost', type: 'button', onclick: () => go(list, 'Fiszki') }, 'Losowe 15'),
      h('button', { class: 'btn ghost', type: 'button', onclick: () => { const src = quizzable(from(list)); if (src.length < 2) { info.textContent = 'Za mało słówek na test. Wybierz inny temat.'; return; } const stage = openStage('Pisanie z pamięci', { onClose: route }); const start = () => runQuiz(stage, { questions: sample(src, 8).map((w) => Q.type(w, list)), again: start }); start(); } }, 'Pisz z pamięci')), info];
}
function session(title, list, dir) {
  const stage = openStage(title, { onClose: () => { document.removeEventListener('keydown', key); route(); } });
  const queue = [...list]; let learned = 0, flipped = false, card, buttons, w, finished = false;
  const flip = () => { flipped = !flipped; card.classList.toggle('flip', flipped); card.setAttribute('aria-label', flipped ? `${w.it}: ${w.pl}` : (dir === 'it' ? w.it : w.pl)); if (flipped && dir === 'pl') speak(w.it); buttons.forEach((b) => { b.disabled = false; }); };
  const grade = (g) => {
    if (buttons[0].disabled) return;
    const retry = seen.has(w.it); seen.add(w.it);
    if (!retry) { if (g === 'hard') { recordAnswer(true); gradeWord(w.it, 'hard'); } else recordAnswer(g === 'good', w.it); }
    queue.shift(); if (g === 'bad') queue.splice(Math.min(3, queue.length), 0, w); else learned++;
    draw();
  };
  const seen = new Set();
  const key = (e) => { if (finished) return; if (e.key === ' ' || e.key === 'Enter') { if (!e.target.closest('button')) { e.preventDefault(); flip(); } } else if (['1', '2', '3'].includes(e.key)) grade(['bad', 'hard', 'good'][e.key - 1]); };
  document.addEventListener('keydown', key);
  function draw() {
    if (!queue.length) { finished = true; endCard(stage, { headline: 'Talia skończona', line: `${list.length} ${plural(list.length, 'słówko', 'słówka', 'słówek')} za tobą. Fiszki przypomną o nich same.` }); return; }
    w = queue[0]; flipped = false;
    const face = (side, text, it) => h('span', { class: `face ${side}` }, h('span', { lang: it ? 'it' : null }, text), side === 'front' ? h('small', {}, 'Dotknij, żeby odwrócić') : null);
    card = h('button', { class: 'card3d', type: 'button', 'aria-label': dir === 'it' ? w.it : w.pl, onclick: flip }, h('span', {}, dir === 'it' ? [face('front', w.it, true), face('back', w.pl)] : [face('front', w.pl), face('back', w.it, true)]));
    buttons = [['bad', 'Nie wiem', 'wróci za chwilę'], ['hard', 'Z trudem', 'wróci jutro'], ['good', 'Wiem', 'wróci później']].map(([g, t, s]) => h('button', { type: 'button', disabled: true, onclick: () => grade(g) }, t, h('small', {}, s)));
    stage.body.replaceChildren(h('div', { class: 'quiz-track' }, h('i', { style: `width:${(learned / list.length) * 100}%` })), h('p', { class: 'quiz-meta' }, `${learned} z ${list.length} gotowe`), card, h('div', { class: 'grades' }, buttons), h('p', { style: 'text-align:center;margin-top:1rem' }, dir === 'it' ? soundBtn(w.it) : null));
    if (dir === 'it') speak(w.it);
  }
  draw();
}

/* ---------- lekcje ---------- */
function lessons() {
  const done = progress().lessons;
  return [h('p', { class: 'lead' }, 'Osiem krótkich lekcji: tyle gramatyki, ile trzeba, żeby czytać menu, przepisy i rozmawiać na targu.'),
    h('div', { class: 'lessons' }, LESSONS.map((l) => h('button', { class: 'lesson', type: 'button', onclick: () => lesson(l) }, h('div', {}, h('h3', {}, l.title), h('p', {}, l.goal)), done[l.id] ? h('span', { class: 'tick', html: ICON.check, title: 'Ukończona' }) : null)))];
}
function lesson(l) {
  const stage = openStage(l.title, { onClose: route });
  const start = () => runQuiz(stage, { questions: shuffle(l.quiz).map(Q.lesson), pass: 0.7, again: start, onDone: ({ passed }) => { if (passed) update((p) => { p.lessons[l.id] = true; }); } });
  const italianCol = { wymowa: 2, rodzajniki: 2, mnoga: 2, rozkazy: 1, miary: 2, 'nazwy-dan': 2, zamawianie: 0, pulapki: 0 }[l.id];
  stage.body.replaceChildren(h('div', { class: 'intro' }, h('p', {}, l.intro), h('div', { class: 'scroll' }, h('table', {}, h('thead', {}, h('tr', {}, l.table.head.map((t) => h('th', {}, t)))), h('tbody', {}, l.table.rows.map((r) => h('tr', {}, r.map((c, i) => h('td', { lang: i === italianCol ? 'it' : null }, i === italianCol ? [h('b', {}, c), ' ', soundBtn(c)] : c))))))), h('p', { class: 'tip' }, l.tip), h('button', { class: 'btn', type: 'button', onclick: start }, 'Sprawdź się')));
}

/* ---------- zwroty i słownik ---------- */
function phrases() {
  return [h('p', { class: 'lead' }, 'Gotowe zdania na różne okazje. Posłuchaj i powtórz na głos.'), h('div', { class: 'phrases' }, PHRASES.map((g) => h('section', {}, h('h2', {}, g.group), h('ul', { class: 'wordlist' }, g.items.map(([it, pl]) => h('li', {}, soundBtn(it), h('div', {}, h('b', { lang: 'it' }, it), pl)))))))];
}
function dictionary() {
  const all = stats(), body = h('tbody'), count = h('p', { class: 'quiet', role: 'status' });
  const q = h('input', { type: 'search', placeholder: 'po włosku lub po polsku' });
  const deck = h('select', {}, h('option', { value: '' }, 'wszystkie tematy'), DECKS.map((d) => h('option', { value: d }, d)));
  const draw = () => {
    const s = q.value.trim().toLowerCase(), list = words().filter((w) => (!deck.value || w.group === deck.value) && (w.it.toLowerCase().includes(s) || w.pl.toLowerCase().includes(s))).sort((a, b) => a.it.localeCompare(b.it, 'it'));
    count.textContent = list.length ? `${list.length} ${plural(list.length, 'słowo', 'słowa', 'słów')}` : deck.value === 'Moje słówka' ? 'Dodaj tu słowa z przepisów: dotknij podkreślonego słowa w kroku i wybierz „Dodaj do fiszek”.' : 'Nie ma takiego słowa. Spróbuj krótszego fragmentu.';
    body.replaceChildren(...list.map((w) => { const b = wordState(w.it, all).box; return h('tr', {}, h('td', { lang: 'it' }, soundBtn(w.it), ' ', h('b', {}, w.it)), h('td', {}, w.pl), h('td', {}, h('span', { class: 'pips', role: 'img', 'aria-label': `Poziom ${b} z 5`, title: `Poziom ${b} z 5` }, [1, 2, 3, 4, 5].map((n) => h('i', { class: n <= b ? 'on' : '' }))), w.group === 'Moje słówka' ? h('button', { class: 'link', type: 'button', onclick: () => { save('bellaMyWords', load('bellaMyWords', []).filter((x) => x.it !== w.it)); draw(); } }, 'Usuń') : null)); }));
  };
  q.addEventListener('input', draw); deck.addEventListener('input', draw); draw();
  return [h('div', { class: 'filters' }, h('label', { class: 'grow' }, h('span', {}, 'Szukaj'), q), h('label', { class: 'grow' }, h('span', {}, 'Temat'), deck)), count, h('div', { class: 'scroll' }, h('table', {}, h('thead', {}, h('tr', {}, h('th', {}, 'Po włosku'), h('th', {}, 'Po polsku'), h('th', {}, 'Ile umiesz'))), body))];
}
getRecipes().then((r) => { recipes = r; route(); addEventListener('hashchange', () => { const id = location.hash.slice(1); if (!id || TABS.some((t) => t[0] === id)) route(); }); }).catch((e) => fail($('#panel'), e));
