import { $, h, getRecipes, fail, progress, scores, currentPlayer, setPlayer, addPoints, recordGame, recordAnswer, vocabulary, quizzable, sample, shuffle, rnd, speak, canSpeak, soundBtn, openStage, sentences, plural } from './core.js';
import { GAPS, SCENES, TOPPINGS, PIZZAS } from './data/learn.js';
import { Q, runQuiz, endCard, decoys } from './quiz.js';

let recipes, pool;
const pts = (n) => `${n} ${plural(n, 'punkt', 'punkty', 'punktów')}`;
function finish(stage, id, score, max, again, extra = []) {
  addPoints(score); const rec = recordGame(id, score), r = max ? score / max : 1;
  endCard(stage, { headline: r >= 0.95 ? 'Perfetto!' : r >= 0.6 ? 'Bravissimo!' : 'Nieźle na początek', line: `${pts(score)}${max ? ` z ${max} możliwych` : ''}${rec ? '. Nowy rekord!' : ''}`, extra, again });
}
const say = (host, ok, text, next, label = 'Dalej') => { const b = h('button', { class: 'btn', type: 'button', onclick: next }, label); host.className = `feedback ${ok ? 'ok' : 'no'}`; host.replaceChildren(h('div', {}, text), b); b.focus({ preventScroll: true }); host.scrollIntoView({ block: 'nearest' }); };
const quiz = (id, title, make, opts = {}) => () => { const stage = openStage(title, { onClose: menu }); const go = () => runQuiz(stage, { id, again: go, ...opts, ...make() }); go(); };

/* ---------- pizzaiolo ---------- */
const SPOTS = [[0, -58], [48, -30], [52, 26], [8, 58], [-44, 38], [-56, -16], [-22, -26], [20, 6], [-12, 20]];
const dots = (f, skip = 0) => SPOTS.map(([x, y], i) => (i % 3 === skip ? '' : f(100 + x * (1 - skip * 0.08), 100 + y, i * 47))).join('');
const ART = {
  pomodoro: () => '<circle cx="100" cy="100" r="78" fill="#d9412c"/>',
  mozzarella: () => dots((x, y, a) => `<ellipse cx="${x}" cy="${y}" rx="17" ry="13" transform="rotate(${a} ${x} ${y})" fill="#fff8e6"/>`),
  prosciutto: () => dots((x, y, a) => `<path d="M${x - 13} ${y - 5}q13-12 26 0l-3 12q-10-7-20 0z" transform="rotate(${a} ${x} ${y})" fill="#f09a9a" stroke="#d87777"/>`, 1),
  salame: () => dots((x, y) => `<circle cx="${x}" cy="${y}" r="11" fill="#a81f1a" stroke="#7c1411" stroke-width="1.5"/><circle cx="${x - 3}" cy="${y + 2}" r="1.7" fill="#eab0a0"/><circle cx="${x + 4}" cy="${y - 3}" r="1.5" fill="#eab0a0"/>`, 2),
  funghi: () => dots((x, y, a) => `<g transform="rotate(${a} ${x} ${y})"><path d="M${x - 10} ${y}a10 9 0 0 1 20 0z" fill="#e5d3b6" stroke="#8d7350"/><rect x="${x - 3}" y="${y}" width="6" height="8" fill="#f3e7d2" stroke="#8d7350"/></g>`, 2),
  olive: () => dots((x, y) => `<circle cx="${x + 9}" cy="${y + 9}" r="5" fill="none" stroke="#241d2b" stroke-width="4"/>`, 1),
  carciofi: () => dots((x, y, a) => `<path d="M${x} ${y - 11}q11 10 0 20q-11-10 0-20z" transform="rotate(${a} ${x} ${y})" fill="#9db068" stroke="#5f7138"/>`, 0),
  basilico: () => dots((x, y, a) => `<path d="M${x - 11} ${y}q11-11 22 0q-11 11-22 0z" transform="rotate(${a} ${x} ${y})" fill="#218a45" stroke="#125a2a"/>`, 0),
  cipolla: () => dots((x, y, a) => `<path d="M${x - 9} ${y}a9 9 0 0 1 18 0" transform="rotate(${a} ${x} ${y})" fill="none" stroke="#a7499a" stroke-width="3"/>`, 2),
  rucola: () => dots((x, y, a) => `<path d="M${x - 14} ${y}q5-7 8-2q4-7 8-1q5-6 9 2q-5 7-10 3q-5 6-9 0q-3 3-6-2z" transform="rotate(${a + 20} ${x} ${y})" fill="#4f9b3a"/>`, 1),
  acciughe: () => dots((x, y, a) => `<path d="M${x - 15} ${y}q8-6 15 0t15 0" transform="rotate(${a} ${x} ${y})" fill="none" stroke="#7d6a58" stroke-width="5" stroke-linecap="round"/>`, 0),
  peperoni: () => dots((x, y, a) => `<path d="M${x - 12} ${y + 3}q12-13 24 0" transform="rotate(${a + 60} ${x} ${y})" fill="none" stroke="#f0a11c" stroke-width="6" stroke-linecap="round"/>`, 1),
};
const LAYERS = ['pomodoro', 'mozzarella', 'prosciutto', 'salame', 'carciofi', 'funghi', 'cipolla', 'peperoni', 'acciughe', 'olive', 'rucola', 'basilico'];
const pizzaSvg = (on) => `<svg class="pizza" viewBox="0 0 200 200" role="img" aria-label="Pizza: ${[...on].map((t) => TOPPINGS[t][1]).join(', ') || 'samo ciasto'}"><circle cx="100" cy="100" r="96" fill="#d99a4a"/><circle cx="100" cy="100" r="84" fill="#f2cf8d"/>${LAYERS.filter((t) => on.has(t)).map((t) => ART[t]()).join('')}</svg>`;
const join = (a) => (a.length > 1 ? `${a.slice(0, -1).join(', ')} e ${a.at(-1)}` : a[0]);
function newOrder(level) {
  const it = (k) => TOPPINGS[k][0];
  if (level < 2) { const extra = sample(LAYERS.slice(2), 1 + level); return { text: `Vorrei una pizza con pomodoro, mozzarella${level ? `, ${it(extra[0])} e ${it(extra[1])}` : ` e ${it(extra[0])}`}, per favore.`, want: new Set(['pomodoro', 'mozzarella', ...extra]) }; }
  const [name, base] = sample(Object.entries(PIZZAS), 1)[0], want = new Set(base);
  const out = sample(base.filter((t) => t !== 'pomodoro'), 1)[0], add = sample(LAYERS.filter((t) => !want.has(t)), level > 3 ? 2 : 1);
  want.delete(out); add.forEach((t) => want.add(t));
  return { text: `Per me ${name} senza ${it(out)}, ma con ${join(add.map(it))}.`, want, base: `${name.replace(/^una /, '')}: ${base.map((t) => TOPPINGS[t][1]).join(', ')}` };
}
function pizzaiolo() {
  const stage = openStage('Pizzaiolo', { onClose: menu }); let round, score, byEar = false; const ROUNDS = 5;
  const intro = () => {
    const ear = h('input', { type: 'checkbox', checked: byEar });
    stage.body.replaceChildren(h('div', { class: 'intro' }, h('div', { html: pizzaSvg(new Set(['pomodoro', 'mozzarella', 'basilico'])) }), h('p', { class: 'lead' }, 'Goście zamawiają po włosku. Połóż na cieście dokładnie to, o co proszą. Uważaj na senza, czyli „bez”.'), canSpeak() ? h('label', {}, ear, ' Tylko ze słuchu, bez napisów') : null, h('button', { class: 'btn', type: 'button', onclick: () => { byEar = ear.checked; round = score = 0; play(); } }, 'Otwieram pizzerię')));
  };
  const play = () => {
    if (round === ROUNDS) { finish(stage, 'pizza', score, ROUNDS * 2, intro); return; }
    const o = newOrder(round), on = new Set(); let tries = 0, hidden = byEar, done = false, stale = false;
    const art = h('div'), fb = h('div', { class: 'feedback', 'aria-live': 'polite' }), paint = () => { art.innerHTML = pizzaSvg(on); };
    const card = h('p', { class: 'quiet', style: 'margin-bottom:1rem' }, !o.base ? '' : hidden ? `Karta: ${Object.entries(PIZZAS).map(([n, t]) => `${n.replace(/^una /, '')} (${t.map((x) => TOPPINGS[x][1]).join(', ')})`).join('; ')}` : `Karta: ${o.base}`);
    const text = h('span', { lang: 'it' }, hidden ? 'Posłuchaj zamówienia' : o.text);
    const tops = h('div', { class: 'tops' }, Object.entries(TOPPINGS).map(([k, [, pl]]) => h('button', { class: 'option pick', type: 'button', 'aria-pressed': 'false', onclick: (e) => { if (done) return; stale = false; on.has(k) ? on.delete(k) : on.add(k); e.currentTarget.setAttribute('aria-pressed', String(on.has(k))); paint(); } }, pl)));
    const serve = h('button', { class: 'btn', type: 'button', onclick: () => {
      if (stale) return; // ta sama pizza drugi raz nie zabiera próby
      tries++; const miss = [...o.want].filter((t) => !on.has(t)), extra = [...on].filter((t) => !o.want.has(t)), ok = !miss.length && !extra.length;
      const why = [miss.length ? `Brakuje: ${miss.map((t) => `${TOPPINGS[t][1]} (${TOPPINGS[t][0]})`).join(', ')}.` : '', extra.length ? `Niepotrzebne: ${extra.map((t) => `${TOPPINGS[t][1]} (${TOPPINGS[t][0]})`).join(', ')}.` : ''].join(' ');
      if (ok || tries === 2) { done = true; serve.disabled = true; recordAnswer(ok); if (ok) score += tries === 1 ? 2 : 1; text.textContent = o.text; say(fb, ok, ok ? 'Gość zachwycony: „Che buona!”' : why, () => { round++; play(); }, round + 1 < ROUNDS ? 'Następny gość' : 'Zamykam pizzerię'); }
      else { stale = true; if (o.base) card.textContent = `Karta: ${o.base}`; fb.className = 'feedback no'; fb.textContent = `Coś się nie zgadza: ${miss.length ? `brakuje ${miss.length}` : ''}${miss.length && extra.length ? ', ' : ''}${extra.length ? `za dużo o ${extra.length}` : ''}. Spróbuj jeszcze raz.`; }
    } }, 'Podaj pizzę');
    paint();
    stage.body.replaceChildren(h('p', { class: 'quiz-meta' }, `Gość ${round + 1} z ${ROUNDS}, ${pts(score)}`), h('div', { class: 'order' }, text, soundBtn(o.text)), card, h('div', { class: 'pizza-row' }, art, tops), h('div', { class: 'row', style: 'margin-top:1.25rem' }, serve), fb);
    speak(o.text);
  };
  intro();
}

/* ---------- targ: etti i euro ---------- */
const ONES = ['zero', 'uno', 'due', 'tre', 'quattro', 'cinque', 'sei', 'sette', 'otto', 'nove', 'dieci', 'undici', 'dodici', 'tredici', 'quattordici', 'quindici', 'sedici', 'diciassette', 'diciotto', 'diciannove'];
const TENS = ['', '', 'venti', 'trenta', 'quaranta', 'cinquanta', 'sessanta', 'settanta', 'ottanta', 'novanta'];
const number = (n) => { if (n < 20) return ONES[n]; const t = TENS[Math.floor(n / 10)], u = n % 10; return u === 0 ? t : (u === 1 || u === 8 ? t.slice(0, -1) : t) + (u === 3 ? 'tré' : ONES[u]); };
const WEIGHTS = [[100, 'un etto'], [150, 'un etto e mezzo'], [200, 'due etti'], [250, 'due etti e mezzo'], [300, 'tre etti'], [400, 'quattro etti'], [500, 'mezzo chilo'], [700, 'sette etti'], [800, 'otto etti'], [1000, 'un chilo']];
const GOODS = [['prosciutto crudo', 'szynki dojrzewającej'], ['parmigiano', 'parmezanu'], ['pomodori', 'pomidorów'], ['olive', 'oliwek'], ['funghi', 'pieczarek'], ['salame', 'salami'], ['zucchine', 'cukinii']];
const scaleSvg = (g) => { const a = (g / 1000) * 270 - 135; const t = [0, 200, 400, 600, 800, 1000].map((v) => { const r = ((v / 1000) * 270 - 135) * Math.PI / 180; return `<text x="${100 + 62 * Math.sin(r)}" y="${104 - 62 * Math.cos(r)}" text-anchor="middle" font-size="11" font-weight="700" fill="#14224a">${v}</text>`; }).join(''); return `<svg class="scale" viewBox="0 0 200 215" role="img" aria-label="Waga pokazuje ${g} gramów"><path d="M25 18h150l-14 16H39z" fill="#5d82cf"/><rect x="92" y="34" width="16" height="10" fill="#14224a"/><path d="M35 200 50 60h100l15 140z" fill="#d42a1c"/><circle cx="100" cy="100" r="80" fill="#fff" stroke="#14224a" stroke-width="5"/>${t}<path d="M100 104V46" stroke="#d42a1c" stroke-width="5" stroke-linecap="round" transform="rotate(${a} 100 100)"/><circle cx="100" cy="100" r="7" fill="#14224a"/><text x="100" y="150" text-anchor="middle" font-size="18" font-weight="800" fill="#14224a">${g} g</text></svg>`; };
function market() {
  const stage = openStage('Na targu', { onClose: menu }); let n, score, goods, weights; const ROUNDS = 6;
  const start = () => { n = score = 0; goods = sample(GOODS, 3); weights = sample(WEIGHTS, 3); play(); };
  const frame = (ask, line, ...rest) => stage.body.replaceChildren(h('p', { class: 'quiz-meta' }, `Zadanie ${n + 1} z ${ROUNDS}, ${pts(score)}`), h('p', { class: 'lead', style: 'margin-bottom:.75rem' }, ask), h('div', { class: 'order' }, h('span', { lang: 'it' }, line), soundBtn(line)), ...rest);
  const next = () => { n++; play(); };
  const play = () => {
    if (n === ROUNDS) { finish(stage, 'market', score, ROUNDS, start); return; }
    const fb = h('div', { class: 'feedback', 'aria-live': 'polite' }); let done = false;
    const settle = (ok, text) => { done = true; if (ok) score++; recordAnswer(ok); say(fb, ok, text, next, n + 1 < ROUNDS ? 'Dalej' : 'Zobacz wynik'); };
    if (n < 3) {
      const [g, words] = weights[n], [it, pl] = goods[n], dial = h('div', { html: scaleSvg(0) });
      const range = h('input', { type: 'range', min: 0, max: 1000, step: 50, value: 0, 'aria-label': 'Waga w gramach', oninput: (e) => { if (!done) dial.innerHTML = scaleSvg(+e.target.value); } });
      const line = `Vorrei ${words} di ${it}, per favore.`;
      frame('Jesteś sprzedawcą. Odważ tyle, ile prosi klient.', line, dial, range, h('button', { class: 'btn', type: 'button', onclick: () => { if (done) return; range.disabled = true; settle(+range.value === g, `${words} ${it.length ? `di ${it}` : ''} to ${g === 1000 ? '1 kg' : `${g} g`} ${pl}.`); } }, 'Zważone'), fb); speak(line);
    } else {
      const euro = 2 + rnd(37), cents = [0, 20, 50, 80][rnd(4)], total = euro * 100 + cents; let sum = 0; const put = [];
      const line = `Sono ${number(euro)} euro${cents ? ` e ${number(cents)}` : ''}.`, out = h('p', { class: 'sum', 'aria-live': 'polite' }, '0,00 €'), fmt = (c) => `${(c / 100).toFixed(2).replace('.', ',')} €`;
      const show = () => { out.textContent = fmt(sum); };
      const money = h('div', { class: 'money' }, [2000, 1000, 500, 200, 100, 50, 20, 10].map((v) => h('button', { type: 'button', class: v >= 500 ? `note n${v / 100}` : 'coin', 'aria-label': `Dołóż ${fmt(v)}`, onclick: () => { if (done) return; sum += v; put.push(v); show(); } }, v >= 100 ? `${v / 100} €` : `${v} c`)));
      frame('Teraz ty płacisz. Odlicz dokładnie tyle, ile mówi sprzedawca.', line, out, money, h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', onclick: () => { if (!done) settle(sum === total, `${line} To ${fmt(total)}.`); } }, 'Płacę'), h('button', { class: 'btn ghost', type: 'button', onclick: () => { if (!done && put.length) { sum -= put.pop(); show(); } } }, 'Cofnij')), fb); speak(line);
    }
  };
  start();
}

/* ---------- restauracja ---------- */
function restaurant() {
  const stage = openStage('W restauracji', { onClose: menu }); let wait, pending = null;
  stage.body.addEventListener('stage-close', () => { clearTimeout(wait); pending?.(); }, { once: true });
  const pickScene = () => stage.body.replaceChildren(h('div', { class: 'intro' }, h('p', { class: 'lead' }, 'Wybierz scenkę. Dostaniesz cel, a rozmowę poprowadzisz po włosku.'), h('div', {}, SCENES.map((s) => h('button', { class: 'lesson', type: 'button', onclick: () => play(s) }, h('div', {}, h('h3', {}, s.title), h('p', {}, s.goal)))))));
  const play = (s) => {
    let i = 0, score = 0; const chat = h('div', { class: 'chat' }), dock = h('div');
    stage.body.replaceChildren(h('p', { class: 'goal' }, h('b', {}, 'Twój cel: '), s.goal), chat, dock);
    const turn = () => {
      if (i === s.turns.length) { finish(stage, 'restaurant', score, s.turns.length * 2, () => play(s), [h('button', { class: 'link', type: 'button', onclick: pickScene }, 'Wybierz inną scenkę')]); return; }
      const [it, pl, answers] = s.turns[i]; let first = true;
      const hint = h('button', { class: 'link', type: 'button', onclick: () => { hint.replaceWith(h('small', {}, pl)); } }, 'Nie rozumiem');
      chat.append(h('div', { class: 'bubble' }, h('span', { lang: 'it' }, it), soundBtn(it), h('div', {}, hint))); speak(it);
      const fb = h('div', { class: 'feedback', 'aria-live': 'polite' });
      dock.replaceChildren(h('div', { class: 'options', style: 'grid-template-columns:1fr' }, shuffle(answers).map((a) => h('button', { class: 'option', type: 'button', lang: 'it', onclick: (e) => {
        const ok = a === answers[0];
        if (ok) { if (first) score += 2; else score += 1; recordAnswer(first); chat.append(h('div', { class: 'bubble me' }, h('span', { lang: 'it' }, a[0]), h('small', {}, a[1]))); speak(a[0]); i++; dock.replaceChildren(); pending = i === s.turns.length ? turn : null; wait = setTimeout(() => { pending = null; turn(); }, 1400); }
        else { first = false; e.currentTarget.disabled = true; e.currentTarget.classList.add('wrong'); fb.className = 'feedback no'; fb.textContent = `To znaczy „${a[1]}” Nie pasuje do pytania albo do twojego celu.`; }
      } }, a[0]))), fb);
      dock.scrollIntoView({ block: 'nearest' });
    };
    turn();
  };
  pickScene();
}

/* ---------- memory ---------- */
function memory() {
  const stage = openStage('Memory', { onClose: menu });
  const intro = () => stage.body.replaceChildren(h('div', { class: 'intro' }, h('p', { class: 'lead' }, 'Odkrywaj po dwie karty i szukaj par. Im mniej ruchów, tym więcej punktów.'), h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', onclick: () => play(false) }, 'Słowa włoskie i polskie'), h('button', { class: 'btn', type: 'button', onclick: () => play(true) }, 'Zdjęcia i nazwy dań'))));
  const play = (photos) => {
    const taken = new Set(), ws = shuffle(pool).filter((w) => w.it.length < 15 && w.pl.length < 18 && !taken.has(w.pl) && taken.add(w.pl)).slice(0, 8);
    const pairs = photos ? sample(recipes, 8).map((r) => [{ img: r.image, fallback: r.polish_name }, { it: r.italian_name }]) : ws.map((w) => [{ it: w.it }, { pl: w.pl }]);
    let open = [], moves = 0, left = 8, busy = false; const meta = h('p', { class: 'quiz-meta' }, 'Ruchy: 0');
    const cardsList = shuffle(pairs.flatMap((p, k) => p.map((c) => ({ ...c, k }))));
    const board = h('div', { class: 'board' }, cardsList.map((c, n) => { const b = h('button', { class: 'mem', type: 'button', 'aria-label': `Karta ${n + 1}, zakryta`, lang: c.it ? 'it' : null, onclick: () => flip(c, b, n) }, c.img ? h('img', { src: c.img, alt: '', onerror: (e) => e.target.replaceWith(c.fallback) }) : c.it || c.pl); return b; }));
    function flip(c, b, n) {
      if (busy || b.matches('.up,.done')) return;
      b.classList.add('up'); b.setAttribute('aria-label', c.it || c.pl || `Zdjęcie ${c.k + 1}`); if (c.it) speak(c.it); open.push([c, b, n]);
      if (open.length < 2) return;
      meta.textContent = `Ruchy: ${++moves}`; const [x, y] = open; open = [];
      if (x[0].k === y[0].k) { [x, y].forEach(([, el]) => el.classList.replace('up', 'done')); if (!--left) setTimeout(() => finish(stage, 'memory', Math.max(3, 20 - Math.max(0, moves - 10)), 20, intro), 900); }
      else { busy = true; setTimeout(() => { [x, y].forEach(([, el, m]) => { el.classList.remove('up'); el.setAttribute('aria-label', `Karta ${m + 1}, zakryta`); }); busy = false; }, 1100); }
    }
    stage.body.replaceChildren(meta, board);
  };
  intro();
}

/* ---------- koszyk ---------- */
function basket() {
  const stage = openStage('Spakuj koszyk', { onClose: menu }); let n, score, max, dishes;
  const start = () => { n = score = max = 0; dishes = sample(recipes.filter((r) => r.ingredients.length >= 4 && r.ingredients.length <= 7 && !r.ingredients.some((i) => i.it.includes('('))), 4); play(); };
  const play = () => {
    if (n === 4) { finish(stage, 'ingredients', score, max, start); return; }
    const r = dishes[n], own = r.ingredients; max += own.length;
    const extra = sample(decoys(r, pool), 10 - own.length);
    const on = new Set(), fb = h('div', { class: 'feedback', 'aria-live': 'polite' });
    const opts = h('div', { class: 'options' }, shuffle([...own, ...extra]).map((w) => h('button', { class: 'option pick', type: 'button', lang: 'it', 'aria-pressed': 'false', 'data-it': w.it, onclick: (e) => { on.has(w.it) ? on.delete(w.it) : on.add(w.it); e.currentTarget.setAttribute('aria-pressed', String(on.has(w.it))); } }, w.it)));
    const go = h('button', { class: 'btn', type: 'button', onclick: () => {
      go.disabled = true; const ok = own.filter((i) => on.has(i.it)).length, bad = on.size - ok, got = Math.max(0, ok - bad); score += got; recordAnswer(got === own.length);
      const pl = Object.fromEntries([...own, ...extra].map((w) => [w.it, w.pl]));
      [...opts.children].forEach((b) => { const it = b.dataset.it, mine = own.some((i) => i.it === it); b.disabled = true; if (mine) b.classList.add('right'); else if (on.has(it)) b.classList.add('wrong'); b.append(h('small', { lang: 'pl' }, pl[it])); });
      say(fb, got === own.length, `Dobre: ${ok} z ${own.length}${bad ? `, niepotrzebne: ${bad}` : ''}. ${pts(got)}.`, () => { n++; play(); });
    } }, 'Sprawdź koszyk');
    stage.body.replaceChildren(h('p', { class: 'quiz-meta' }, `Danie ${n + 1} z 4, ${pts(score)}`), h('img', { class: 'q-img', src: r.image, alt: '' }), h('p', { class: 'q-ask' }, `Wybierz ${own.length} ${plural(own.length, 'składnik', 'składniki', 'składników')} z naszego przepisu na`), h('p', { class: 'q-big', lang: 'it' }, r.italian_name), opts, h('div', { class: 'row', style: 'margin-top:1.25rem' }, go), fb);
    stage.body.parentElement.scrollTop = 0;
  };
  start();
}

/* ---------- kolejność kroków ---------- */
function stepsGame() {
  const stage = openStage('Co po czym?', { onClose: menu });
  const start = () => {
    const list = recipes.map((r) => ({ r, t: window.recipeInstructions?.[r.id] })).filter((x) => x.t).map((x) => ({ r: x.r, it: sentences(x.t.it), pl: sentences(x.t.pl) })).filter((x) => x.it.length >= 4 && x.it.length <= 6 && x.it.every((s) => s.length < 190));
    const { r, it, pl } = sample(list, 1)[0]; let at = 0, slips = 0;
    const fb = h('div', { class: 'feedback', 'aria-live': 'polite' });
    const rows = shuffle(it.map((s, i) => ({ s, i }))).map(({ s, i }) => { const num = h('b', {}, '?'), b = h('button', { class: 'option', type: 'button', onclick: () => {
      if (i === at) { num.textContent = ++at; b.disabled = true; b.classList.add('right'); b.classList.remove('wrong'); b.lastChild.append(h('small', { lang: 'pl' }, pl[i])); fb.className = 'feedback'; fb.textContent = ''; speak(s); if (at === it.length) { recordAnswer(slips === 0); say(fb, true, slips ? `Ułożone, pomyłki: ${slips}.` : 'Ułożone bez pomyłki!', () => finish(stage, 'steps', Math.max(1, it.length - slips), it.length, start), 'Zobacz wynik'); } }
      else { slips++; b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); fb.className = 'feedback no'; fb.textContent = 'Jeszcze nie ten krok. Szukaj słów takich jak poi, infine, servi.'; }
    } }, num, h('span', { lang: 'it' }, s)); return h('li', {}, b); });
    stage.body.replaceChildren(h('p', { class: 'q-ask' }, 'Dotykaj kroków w kolejności gotowania'), h('p', { class: 'q-big', lang: 'it' }, r.italian_name), h('ol', { class: 'orders' }, rows), fb);
  };
  start();
}

/* ---------- zgadnij danie ---------- */
function guess() {
  const stage = openStage('Zgadnij danie', { onClose: menu }); let n, score, dishes;
  const start = () => { n = score = 0; dishes = sample(recipes.filter((r) => r.ingredients.length >= 4), 5); play(); };
  const play = () => {
    if (n === 5) { finish(stage, 'guessrecipe', score, 20, start); return; }
    const r = dishes[n], clues = shuffle(r.ingredients), fits = (x) => clues.slice(0, 4).every((c) => x.ingredients.some((i) => i.pl === c.pl));
    const opts = shuffle([r, ...sample(recipes.filter((x) => x.id !== r.id && x.category === r.category && !fits(x)), 3)]); let shown = 1, done = false;
    const hints = h('div', { class: 'hints' }), fb = h('div', { class: 'feedback', 'aria-live': 'polite' }), worth = h('p', { class: 'quiet' });
    const draw = () => { hints.replaceChildren(...clues.slice(0, shown).map((c) => h('span', { lang: 'it', title: c.pl }, c.it))); worth.textContent = `Teraz za ${pts(Math.max(1, 5 - shown))}`; more.disabled = shown >= Math.min(4, clues.length); };
    const more = h('button', { class: 'btn ghost small', type: 'button', onclick: () => { shown++; speak(clues[shown - 1].it); draw(); } }, 'Kolejny składnik'); draw();
    const grid = h('div', { class: 'photos' }, opts.map((o) => h('button', { class: 'option', type: 'button', onclick: (e) => {
      if (done) return; done = true; const ok = o === r, got = ok ? Math.max(1, 5 - shown) : 0; score += got; more.disabled = true; recordAnswer(ok); [...grid.children].forEach((b, k) => { b.disabled = true; if (opts[k] === r) b.classList.add('right'); }); if (!ok) e.currentTarget.classList.add('wrong'); speak(r.italian_name);
      say(fb, ok, `${r.italian_name}: ${r.ingredients.map((i) => `${i.it} (${i.pl})`).join(', ')}.`, () => { n++; play(); });
    } }, h('img', { src: o.image, alt: '' }), h('span', { lang: 'it' }, o.italian_name))));
    stage.body.replaceChildren(h('p', { class: 'quiz-meta' }, `Danie ${n + 1} z 5, ${pts(score)}`), h('p', { class: 'q-ask' }, 'W którym daniu jest ten składnik? Im mniej podpowiedzi, tym więcej punktów.'), h('div', { class: 'hints', style: 'margin:1rem 0 .5rem' }, hints), h('div', { class: 'row', style: 'margin-bottom:1.25rem' }, more, worth), grid, fb);
  };
  start();
}

/* ---------- szukanie słów ---------- */
function wordsearch() {
  const stage = openStage('Ukryte słowa', { onClose: menu }); const N = 10;
  const start = () => {
    const plSeen = new Set(), ws = shuffle(pool).filter((w) => /^[a-zàèéìòù]{4,9}$/i.test(w.it) && !plSeen.has(w.pl) && plSeen.add(w.pl)).slice(0, 14);
    const cells = Array(N * N).fill(''), placed = [];
    for (const w of ws) { if (placed.length === 7) break; const word = w.it.toLowerCase(); if (placed.some((p) => p.it.toLowerCase().includes(word) || word.includes(p.it.toLowerCase()))) continue; for (let t = 0; t < 120; t++) { const [dx, dy] = [[1, 0], [0, 1], [1, 1]][rnd(3)], L = w.it.length, x = rnd(N - dx * (L - 1)), y = rnd(N - dy * (L - 1)); const idx = [...w.it.toLowerCase()].map((_, i) => (y + dy * i) * N + x + dx * i); if (idx.every((c, i) => !cells[c] || cells[c] === w.it[i].toLowerCase())) { idx.forEach((c, i) => { cells[c] = w.it[i].toLowerCase(); }); placed.push({ ...w, idx }); break; } } }
    const abc = 'aaeeiioolnrstcpdmgbfuvz'; cells.forEach((c, i) => { if (!c) cells[i] = abc[rnd(abc.length)]; });
    let from = null, left = placed.length, misses = 0;
    const li = placed.map((w) => h('li', {}, w.pl)), status = h('p', { class: 'quiet', 'aria-live': 'polite' }, 'Dotknij pierwszej, a potem ostatniej litery słowa.');
    const grid = h('div', { class: 'grid' }, cells.map((c, i) => h('button', { class: 'cell', type: 'button', onclick: () => tap(i) }, c)));
    const tap = (i) => {
      const el = grid.children[i];
      if (from == null) { from = i; el.classList.add('start'); return; }
      grid.children[from].classList.remove('start'); const a = from; from = null; if (a === i) return;
      const k = placed.findIndex((w) => !w.hit && ((w.idx[0] === a && w.idx.at(-1) === i) || (w.idx[0] === i && w.idx.at(-1) === a)));
      if (k < 0) { misses++; status.textContent = 'To nie jest żadne z szukanych słów.'; return; }
      const w = placed[k]; w.hit = true; w.idx.forEach((c) => grid.children[c].classList.add('found')); li[k].classList.add('hit'); li[k].append(` = ${w.it}`); status.textContent = `${w.it}: ${w.pl}`; speak(w.it); recordAnswer(true, w.it);
      if (!--left) setTimeout(() => finish(stage, 'wordsearch', Math.max(placed.length, placed.length * 2 - misses), placed.length * 2, start), 1100);
    };
    stage.body.replaceChildren(h('div', { class: 'intro' }, h('p', { class: 'lead' }, 'Znajdź włoskie odpowiedniki. Słowa biegną w prawo, w dół albo na ukos.'), h('div', { class: 'ws' }, grid, h('div', {}, h('ul', {}, li), h('div', { style: 'margin-top:1rem' }, status)))));
  };
  start();
}

/* ---------- menu ---------- */
const food = () => pool.filter((w) => w.group !== 'Moje słówka');
const GAMES = [
  ['pizza', 'Pizzaiolo', 'Goście zamawiają po włosku, a ty układasz składniki na cieście.', pizzaiolo],
  ['market', 'Na targu', 'Odważ dwa etti oliwek i zapłać tyle, ile trzeba.', market],
  ['restaurant', 'W restauracji', 'Sześć scenek z celem do osiągnięcia: od kawy po stek.', restaurant],
  ['marathon', 'Maraton', '60 sekund. Seria pięciu trafień daje dodatkowe punkty.', quiz('marathon', 'Maraton', () => { let bag = []; return { seconds: 60, next: () => { if (!bag.length) bag = shuffle(food()); const w = bag.pop(); return (rnd(2) ? Q.toPl : Q.toIt)(w, pool); } }; })],
  ['memory', 'Memory', 'Pary słów albo zdjęcia i nazwy dań.', memory],
  ['listen', 'Co słyszysz?', 'Rozpoznaj słowo ze słuchu, także w zwolnionym tempie.', quiz('listen', 'Co słyszysz?', () => ({ questions: sample(food(), 8).map((w) => Q.listen(w, pool)) }))],
  ['translation', 'Tłumacz', 'Dziesięć słówek w obie strony.', quiz('translation', 'Tłumacz', () => ({ questions: sample(food(), 10).map((w, i) => (i % 2 ? Q.toIt : Q.toPl)(w, pool)) }))],
  ['spelling', 'Ułóż słowo', 'Złóż włoskie słowo z rozsypanych liter.', quiz('spelling', 'Ułóż słowo', () => ({ questions: sample(food().filter((w) => w.it.length >= 4 && w.it.length <= 11), 7).map(Q.tiles) }))],
  ['wordsearch', 'Ukryte słowa', 'Wykreślanka: szukasz po polsku, znajdujesz po włosku.', wordsearch],
  ['fillblank', 'Uzupełnij zdanie', 'Zdania z kuchni i restauracji z jedną luką.', quiz('fillblank', 'Uzupełnij zdanie', () => ({ questions: sample(GAPS, 8).map(Q.gap) }))],
  ['ingredients', 'Spakuj koszyk', 'Wybierz składniki, których wymaga przepis.', basket],
  ['intruder', 'Intruz', 'Jeden składnik nie pasuje do dania. Który?', quiz('intruder', 'Intruz', () => ({ questions: sample(recipes.filter((r) => r.ingredients.filter((i) => !i.it.includes('(')).length >= 4), 8).map((r) => Q.intruder(r, pool)) }))],
  ['guessrecipe', 'Zgadnij danie', 'Składniki odsłaniają się po jednym.', guess],
  ['steps', 'Co po czym?', 'Ułóż kroki prawdziwego przepisu po włosku.', stepsGame],
];
const art = { pizza: () => h('div', { html: pizzaSvg(new Set(['pomodoro', 'mozzarella', 'olive', 'basilico'])), style: 'position:static' }), market: () => h('div', { html: scaleSvg(300), style: 'position:static' }), restaurant: () => h('img', { src: 'images/recipes/bistecca_alla_fiorentina.jpg', alt: '', class: 'plate' }) };
function menu() {
  const best = progress().best, [a, b, c, ...rest] = GAMES;
  $('#games').replaceChildren(h('div', { class: 'featured' }, [[a, ''], [b, 'yellow'], [c, 'red']].map(([[id, t, d, run], cls]) => h('button', { class: `game-big ${cls}`, type: 'button', onclick: run }, art[id]?.(), h('h3', {}, t), h('span', {}, d), best[id] ? h('span', {}, `Rekord: ${best[id]}`) : null))),
    h('div', { class: 'game-list' }, rest.map(([id, t, d, run]) => h('button', { class: 'lesson', type: 'button', onclick: run }, h('div', {}, h('h3', {}, t), h('p', {}, d)), best[id] ? h('span', { class: 'best' }, `Rekord: ${best[id]}`) : null))));
  players();
}
function players() {
  const s = scores(), me = currentPlayer(), names = Object.keys(s).sort((x, y) => s[y] - s[x]);
  const input = h('input', { type: 'text', maxlength: 20, placeholder: 'Imię gracza', 'aria-label': 'Imię nowego gracza' });
  $('#players').replaceChildren(h('span', {}, names.length ? 'Kto gra?' : 'Gracie razem? Dodajcie imiona i liczcie punkty.'), h('div', { class: 'chips' }, names.map((n) => h('button', { class: 'chip', type: 'button', 'aria-pressed': String(n === me), onclick: () => { setPlayer(n); players(); } }, `${n}: ${s[n]}`))),
    h('form', { onsubmit: (e) => { e.preventDefault(); const n = input.value.trim(); if (n) { setPlayer(n); players(); } } }, input, h('button', { class: 'btn ghost', type: 'submit' }, 'Dodaj gracza')));
}
getRecipes().then((r) => { recipes = r; pool = quizzable(vocabulary(r)); menu(); }).catch((e) => fail($('#games'), e));
