// Jeden silnik pytań dla gier, lekcji, regionów i zadania dnia.
import { h, shuffle, sample, rnd, speak, canSpeak, soundBtn, recordAnswer, recordGame, addPoints, quizzable, regionById, plural, ICON } from './core.js';

const norm = (s) => s.toLowerCase().trim().replace(/[’`]/g, "'").replace(/\s+/g, ' ');
const bare = (s) => norm(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '');

/* ---------- budowanie pytań ---------- */
// Znaczenia bez nawiasów i niezależnie od szyku: „kandyzowane owoce” = „owoce kandyzowane”.
const senses = (pl) => pl.toLowerCase().replace(/\([^)]*\)/g, '').split(',').map((s) => s.trim().split(/\s+/).sort().join(' ')).filter(Boolean);
const flat = (s) => ` ${s.toLowerCase().replace(/[^\p{L}]+/gu, ' ').trim()} `;
// Składniki, których na pewno nie ma w przepisie: ani na liście, ani w opisie kroków.
export function decoys(r, pool) {
  const own = r.ingredients.map((i) => i.it.toLowerCase()), ownPl = new Set(r.ingredients.map((i) => i.pl.toLowerCase())), text = flat(window.recipeInstructions?.[r.id]?.it || '');
  return pool.filter((w) => {
    const it = w.it.toLowerCase();
    return !ownPl.has(w.pl.toLowerCase()) && !['acqua', 'sale', 'pasta', 'impasto'].includes(it) && !['Czynności w kuchni', 'Naczynia i miary', 'Moje słówka'].includes(w.group)
      && !own.some((o) => o.includes(it) || it.includes(o)) && !text.includes(flat(w.it)) && !(/^pomodor[oi]$/.test(it) && own.some((o) => /^pomodor[oi]$/.test(o)));
  });
}
const others = (pool, w, key, n = 3) => {
  const seen = new Set([w[key]]), out = [], mine = new Set(senses(w.pl));
  const same = shuffle(pool.filter((x) => x.group && x.group === w.group)), rest = shuffle(pool);
  for (const x of [...same, ...rest]) {
    if (out.length === n) break;
    if (seen.has(x[key]) || x.pl === w.pl || x.it === w.it || senses(x.pl).some((s) => mine.has(s))) continue;
    seen.add(x[key]); out.push(x);
  }
  return out;
};
const choice = (right, wrong, rest) => { const options = shuffle([right, ...wrong]); return { type: 'choice', options, answer: options.indexOf(right), ...rest }; };
export const Q = {
  toPl: (w, pool) => choice({ text: w.pl }, others(pool, w, 'pl').map((x) => ({ text: x.pl })), { ask: 'Co to znaczy?', big: w.it, it: true, say: w.it, word: w.it, note: `${w.it} = ${w.pl}` }),
  toIt: (w, pool) => choice({ text: w.it, it: true }, others(pool, w, 'it').map((x) => ({ text: x.it, it: true })), { ask: 'Jak to będzie po włosku?', big: w.pl, word: w.it, after: w.it, note: `${w.pl} = ${w.it}` }),
  listen: (w, pool) => choice({ text: w.pl }, others(pool, w, 'pl').map((x) => ({ text: x.pl })), { ask: 'Posłuchaj i wybierz znaczenie', audio: w.it, word: w.it, note: `${w.it} = ${w.pl}` }),
  type: (w, pool = []) => ({ type: 'type', ask: 'Napisz po włosku', big: w.pl, answerText: w.it, accept: [w.it, ...pool.filter((x) => x.pl === w.pl).map((x) => x.it)], word: w.it, after: w.it, note: `${w.pl} = ${w.it}` }),
  tiles: (w) => ({ type: 'tiles', ask: 'Ułóż słowo z liter', big: w.pl, answerText: w.it, word: w.it, after: w.it, note: `${w.pl} = ${w.it}` }),
  gap: ([s, ok, a, b, c, pl]) => choice({ text: ok, it: true }, [a, b, c].map((t) => ({ text: t, it: true })), { ask: 'Które słowo pasuje?', big: s.replace('___', '…'), it: true, note: `${s.replace('___', ok)} ${pl}`, after: s.replace('___', ok) }),
  dish: (r, all) => choice({ text: r.italian_name, it: true }, sample(all.filter((x) => x.id !== r.id && x.category === r.category && x.image !== r.image && x.polish_name !== r.polish_name), 3).map((x) => ({ text: x.italian_name, it: true })), { ask: 'Co to za danie?', img: r.image, imgText: r.polish_name, after: r.italian_name, note: r.italian_name === r.polish_name ? `To ${r.italian_name}` : `${r.italian_name}: ${r.polish_name}` }),
  region: (r, all) => {
    const ids = [...new Set(all.map((x) => x.region).filter((x) => x && x !== r.region))];
    return choice({ text: regionById(r.region).pl }, sample(ids, 3).map((i) => ({ text: regionById(i).pl })), { ask: 'Z którego regionu pochodzi?', big: r.italian_name, it: true, img: r.image, note: `${r.italian_name}: ${regionById(r.region).pl}` });
  },
  intruder: (r, pool) => {
    const bad = sample(decoys(r, pool), 1)[0];
    return choice({ text: bad.it, it: true, sub: bad.pl }, sample(r.ingredients.filter((i) => !i.it.includes('(')), 3).map((i) => ({ text: i.it, it: true, sub: i.pl })), { ask: 'Czego nie ma w naszym przepisie na to danie?', big: r.italian_name, it: true, img: r.image, hideSub: true, note: `${bad.it} (${bad.pl}) nie pasuje. W przepisie są: ${r.ingredients.map((i) => i.it).join(', ')}.` });
  },
  lesson: (q) => choice({ text: q.o[q.a] }, q.o.filter((_, i) => i !== q.a).map((t) => ({ text: t })), { ask: 'Wybierz odpowiedź', big: q.q.replace('___', '…'), note: q.e, after: q.s }),
};
export function mixed(words, pool, { typing = true } = {}) {
  const ok = quizzable(words);
  const kinds = [Q.toPl, Q.toIt, ...(canSpeak() ? [Q.listen] : []), ...(typing ? [Q.tiles] : [])];
  return ok.map((w, i) => { const k = kinds[(i + rnd(2)) % kinds.length]; return k === Q.tiles && w.it.length > 12 ? Q.toIt(w, pool) : k(w, pool); });
}

/* ---------- prowadzenie quizu ---------- */
export function runQuiz(stage, { questions, next, id, seconds, pointsPer = 1, pass, onDone, again }) {
  const { body } = stage;
  let i = 0, good = 0, chain = 0, points = 0, timer, auto, over = false, advance = null;
  const missed = [];
  const total = questions?.length;
  const bar = h('i');
  const meta = h('div', { class: 'quiz-meta', 'aria-live': 'off' });
  const area = h('div', { class: 'quiz-area' });
  body.replaceChildren(h('div', { class: 'quiz-track', role: 'presentation' }, bar), meta, area);

  const onKey = (e) => {
    if (e.target.matches('input')) return;
    if (e.key === 'Enter' && advance && !e.target.matches('button')) { e.preventDefault(); advance(); }
    else if (/^[1-4]$/.test(e.key)) area.querySelectorAll('.option:not(:disabled)')[e.key - 1]?.click();
  };
  document.addEventListener('keydown', onKey);
  const stop = () => { clearInterval(timer); clearTimeout(auto); document.removeEventListener('keydown', onKey); over = true; };
  body.addEventListener('stage-close', stop, { once: true });

  if (seconds) {
    const end = Date.now() + seconds * 1000;
    timer = setInterval(() => {
      const left = Math.max(0, end - Date.now());
      bar.style.width = `${left / seconds / 10}%`; meta.textContent = `${Math.ceil(left / 1000)} s, punkty: ${points}`;
      if (!left) finish();
    }, 200);
  }
  show();

  function show() {
    if (over) return;
    advance = null;
    const q = questions ? questions[i] : next();
    if (!q) return finish();
    if (!seconds) { bar.style.width = `${(i / total) * 100}%`; meta.textContent = `Pytanie ${i + 1} z ${total}`; }
    const card = h('div', { class: 'question' });
    if (q.img) card.append(h('img', { class: 'q-img', src: q.img, alt: q.big ? '' : 'Zdjęcie dania do rozpoznania', onerror: (e) => { if (q.imgText) e.target.replaceWith(h('p', { class: 'q-big' }, q.imgText)); else e.target.remove(); } }));
    card.append(h('p', { class: 'q-ask' }, q.ask));
    if (q.big) card.append(h('p', { class: 'q-big', lang: q.it ? 'it' : null }, q.big, q.say ? soundBtn(q.say) : null));
    if (q.audio) {
      const text = h('button', { class: 'link', type: 'button', onclick: () => { text.replaceWith(h('b', { lang: 'it' }, q.audio)); } }, 'Pokaż słowo');
      card.append(h('div', { class: 'q-audio' }, soundBtn(q.audio, 'huge'), h('button', { class: 'btn ghost small', type: 'button', onclick: () => speak(q.audio, 0.55) }, 'Wolniej'), text));
      speak(q.audio);
    }
    const feedback = h('div', { class: 'feedback', 'aria-live': 'polite' });
    if (q.type === 'choice') {
      const list = h('div', { class: 'options' }, q.options.map((o, n) => h('button', { class: 'option', type: 'button', lang: o.it ? 'it' : null, onclick: (e) => answer(n === q.answer, e.currentTarget) }, h('span', {}, o.text), o.sub && !q.hideSub ? h('small', {}, o.sub) : null)));
      card.append(list);
    } else if (q.type === 'type') {
      const input = h('input', { type: 'text', lang: 'it', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': 'Odpowiedź po włosku' });
      const form = h('form', { class: 'type-row', onsubmit: (e) => { e.preventDefault(); if (!input.value.trim() || input.disabled) return; input.disabled = true; const exact = q.accept.some((a) => norm(a) === norm(input.value)); answer(exact || q.accept.some((a) => bare(a) === bare(input.value)), null, !exact); } }, input, h('button', { class: 'btn', type: 'submit' }, 'Sprawdź'));
      card.append(form); setTimeout(() => input.focus(), 50);
    } else if (q.type === 'tiles') {
      const letters = shuffle([...q.answerText].filter((c) => c !== ' ').map((c, n) => ({ c, n })));
      const slots = [...q.answerText].map((c) => h('span', { class: c === ' ' ? 'slot space' : 'slot' }));
      const open = slots.filter((s) => !s.classList.contains('space'));
      const target = [...q.answerText].filter((c) => c !== ' ');
      let at = 0, slips = 0; const tried = new Set(); // ten sam zły klocek liczy się raz
      card.append(h('div', { class: 'slots', 'aria-label': 'Ułożone litery' }, slots), h('div', { class: 'tiles' }, letters.map(({ c }) => h('button', { class: 'tile', type: 'button', onclick: (e) => {
        const b = e.currentTarget;
        if (at >= target.length) return;
        if (c === target[at]) { open[at].textContent = c; at++; tried.clear(); b.disabled = true; if (at === target.length) answer(slips < 3); }
        else if (!tried.has(b)) { tried.add(b); slips++; b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); if (slips === 3) { open.forEach((s, n) => { s.textContent = target[n]; }); answer(false); } }
      } }, c))), h('p', { class: 'quiet' }, 'Możesz pomylić się dwa razy.'));
    }
    card.append(feedback); area.replaceChildren(card);

    function answer(ok, btn, accent) {
      if (advance || over) return;
      card.querySelectorAll('.option, .tile, .type-row button').forEach((b) => { b.disabled = true; });
      if (q.type === 'choice') { const opts = [...card.querySelectorAll('.option')]; opts[q.answer].classList.add('right'); if (!ok) btn?.classList.add('wrong'); if (q.hideSub) opts.forEach((b, n) => b.append(h('small', { lang: 'pl' }, q.options[n].sub))); }
      recordAnswer(ok, q.word);
      if (ok) { good++; chain++; const plus = pointsPer + (seconds && chain % 5 === 0 ? 2 : 0); points += plus; } else { chain = 0; missed.push(q); }
      if (q.after) speak(q.after);
      advance = () => { clearTimeout(auto); i++; show(); };
      if (seconds) { feedback.className = `feedback ${ok ? 'ok' : 'no'}`; feedback.textContent = ok ? (chain % 5 === 0 ? `Seria ${chain}! Dodatkowe 2 punkty` : 'Dobrze') : q.note; auto = setTimeout(() => { if (!over) advance(); }, ok ? 450 : 1600); return; }
      feedback.className = `feedback ${ok ? 'ok' : 'no'}`;
      const nextBtn = h('button', { class: 'btn', type: 'button', onclick: () => advance() }, i + 1 < total ? 'Dalej' : 'Zobacz wynik');
      feedback.replaceChildren(h('div', {}, h('b', {}, ok ? 'Dobrze! ' : 'Nie tym razem. '), q.note || '', accent && ok ? ' Zwróć uwagę na akcenty.' : ''), nextBtn);
      nextBtn.focus({ preventScroll: true }); feedback.scrollIntoView({ block: 'nearest' });
    }
  }

  function finish() {
    if (over) return;
    stop();
    addPoints(points);
    const asked = seconds ? good + missed.length : total;
    const ratio = asked ? good / asked : 0;
    const record = id ? recordGame(id, points) : false;
    onDone?.({ good, asked, ratio, passed: ratio >= (pass ?? 0) });
    endCard(stage, {
      headline: ratio === 1 && asked ? 'Perfetto!' : ratio >= 0.7 ? 'Bravissimo!' : ratio >= 0.4 ? 'Niezły początek' : 'Spróbuj jeszcze raz',
      line: `${good} z ${asked} ${plural(asked, 'odpowiedzi', 'odpowiedzi', 'odpowiedzi')} dobrze${id ? `, ${points} ${plural(points, 'punkt', 'punkty', 'punktów')}` : ''}${record ? '. Nowy rekord!' : ''}`,
      extra: [pass != null && h('p', {}, ratio >= pass ? 'Zaliczone.' : `Do zaliczenia potrzeba ${Math.round(pass * 100)}%.`),
        missed.length ? h('div', { class: 'missed' }, h('h3', {}, 'Do powtórki'), h('ul', {}, missed.map((q) => h('li', {}, q.note)))) : null], again });
  }
}
export function endCard(stage, { headline, line, extra = [], again }) {
  stage.body.replaceChildren(h('div', { class: 'endcard' }, h('p', { class: 'end-head' }, headline), h('p', { class: 'end-line' }, line), ...extra.filter(Boolean),
    h('div', { class: 'row' }, again ? h('button', { class: 'btn', type: 'button', onclick: again }, 'Jeszcze raz') : null, h('button', { class: 'btn ghost', type: 'button', onclick: stage.close }, 'Zamknij'))));
}
export { ICON };
