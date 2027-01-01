import { $, $$, h, keepFocus, getRecipes, fail, progress, update, toggleIn, sentences, soundBtn, speak, glossed, openStage, toast, regionById, vocabulary, quizzable, shuffle, plural, ICON } from './core.js';
import { REGIONS } from './data/regions.js';
import { Q, runQuiz } from './quiz.js';

const CATS = { pasta: 'Makarony', risotto: 'Risotto', zupa: 'Zupy', 'mięso': 'Mięsa', ryby: 'Ryby', przystawka: 'Przystawki', warzywa: 'Warzywa', pizza: 'Pizza', pieczywo: 'Pieczywo', deser: 'Desery' };
const fold = (s) => s.toLowerCase().replace(/ł/g, 'l').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
let recipes, cat = '', index, opened = null;
const textOf = (r) => window.recipeInstructions?.[r.id];

function list() {
  const p = progress(), words = fold($('#q').value).split(/\s+/).filter(Boolean), region = $('#region').value, mine = $('#mine').value;
  const found = recipes.filter((r) => (!cat || r.category === cat) && (!region || r.region === region)
    && (!mine || (mine === 'new' ? !p.viewedRecipes.includes(r.id) : p[mine].includes(r.id))) && words.every((w) => index.get(r.id).includes(w)));
  $('#count').textContent = `${found.length} ${plural(found.length, 'przepis', 'przepisy', 'przepisów')}`;
  $('#list').replaceChildren(...(found.length ? found.map((r) => h('a', { class: 'recipe', href: `#r${r.id}` }, h('img', { src: r.image, alt: '', loading: 'lazy', width: 400, height: 300 }),
    p.cooked.includes(r.id) ? h('span', { class: 'flag' }, 'Ugotowane') : p.favorites.includes(r.id) ? h('span', { class: 'flag' }, 'Ulubione') : null,
    h('h3', { lang: 'it' }, r.italian_name), h('p', {}, r.polish_name === r.italian_name ? '' : r.polish_name), r.region ? h('p', { class: 'quiet' }, regionById(r.region).pl) : null))
    : [h('div', {}, h('p', {}, 'Nic nie pasuje do tych filtrów.'), h('button', { class: 'btn', type: 'button', onclick: () => { $('#q').value = $('#region').value = $('#mine').value = ''; cat = ''; chips(); list(); } }, 'Wyczyść filtry'))]));
}
function chips() {
  $('#cats').replaceChildren(...[['', 'Wszystko'], ...Object.entries(CATS)].map(([k, t]) => h('button', { class: 'chip', type: 'button', 'aria-pressed': String(k === cat), onclick: () => { const refocus = keepFocus(); cat = k; chips(); list(); refocus(); } }, t)));
}

/* minutnik: czas czytany z polskiego kroku */
function minutes(pl) {
  const hm = pl.match(/(\d+)\s*godzin\S*\s+i\s+(\d+)\s*minut/); if (hm) return +hm[1] * 60 + +hm[2];
  if (/\d\s*godzin/.test(pl)) pl = pl.replace(/co \d+ minut\S*/g, '');
  const m = pl.match(/(\d+)(?:[–-](\d+))?\s*minut/); if (m) return +m[1];
  if (/półtorej godziny/.test(pl)) return 90;
  const g = pl.match(/(\d+)(?:,(\d))?(?:[–-]\d+)?\s*godzin/); if (g) return +g[1] * 60 + (g[2] ? +g[2] * 6 : 0);
  return /(przez|na|co najmniej) godzinę/.test(pl) ? 60 : 0;
}
const running = new Set();
function timerBtn(min) {
  const label = min >= 60 ? `${Math.floor(min / 60)} godz.${min % 60 ? ` ${min % 60} min` : ''}` : `${min} min`;
  let id = null, end;
  const txt = h('span', {}, `Minutnik: ${label}`);
  const b = h('button', { class: 'btn ghost small timer', type: 'button', onclick: () => {
    if (id) { stop(); return; }
    end = Date.now() + min * 60000; b.classList.add('run'); tick(); id = setInterval(tick, 500); running.add(id);
  } }, h('span', { html: ICON.clock, style: 'display:flex' }), txt);
  const stop = () => { clearInterval(id); running.delete(id); id = null; b.classList.remove('run'); txt.textContent = `Minutnik: ${label}`; };
  const tick = () => {
    const s = Math.max(0, Math.round((end - Date.now()) / 1000));
    txt.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}, zatrzymaj`;
    if (!s) { stop(); toast(`Minęło: ${label}`); speak('È pronto!'); beep(); }
  };
  return b;
}
function beep() {
  try { const c = new AudioContext(); [0, 0.3, 0.6].forEach((t) => { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = 880; g.gain.value = 0.15; o.connect(g).connect(c.destination); o.start(c.currentTime + t); o.stop(c.currentTime + t + 0.15); }); setTimeout(() => c.close(), 1500); } catch { /* bez dźwięku */ }
}

function steps(r) { const t = textOf(r); if (!t) return []; const pl = sentences(t.pl); return sentences(t.it).map((it, i) => ({ it, pl: pl[i] || '' })); }
function view(r) {
  const st = steps(r);
  update((p) => { if (!p.viewedRecipes.includes(r.id)) p.viewedRecipes.push(r.id); });
  const stage = openStage(r.polish_name, { wide: true, onClose: () => { running.forEach(clearInterval); running.clear(); opened = null; if (location.hash) history.replaceState(null, '', location.pathname + location.search); list(); } });
  opened = stage; stage.id = r.id;
  const flag = (field, on, off) => {
    const b = h('button', { class: 'btn ghost', type: 'button', onclick: () => { toggleIn(field, r.id); paint(); } });
    const paint = () => { const yes = progress()[field].includes(r.id); b.textContent = yes ? on : off; b.setAttribute('aria-pressed', String(yes)); b.classList.toggle('ghost', !yes); };
    paint(); return b;
  };
  const stepsBox = h('div', { class: 'mode-both' }, h('ol', { class: 'steps' }, st.map((s) => {
    const min = minutes(s.pl), pl = h('p', { class: 'step-pl' }, s.pl);
    return h('li', {}, h('p', { class: 'step-it' }, glossed(s.it, r), ' ', soundBtn(s.it)), pl, h('div', { class: 'row' }, h('button', { class: 'link reveal', type: 'button', onclick: () => pl.classList.toggle('show') }, 'Pokaż tłumaczenie'), min ? timerBtn(min) : null));
  })));
  const seg = h('div', { class: 'seg', role: 'group', 'aria-label': 'Język kroków' }, [['both', 'Oba języki'], ['it', 'Po włosku'], ['pl', 'Po polsku']].map(([m, t]) => h('button', { type: 'button', 'aria-pressed': String(m === 'both'), onclick: (e) => { stepsBox.className = `mode-${m}`; [...seg.children].forEach((x) => x.setAttribute('aria-pressed', String(x === e.currentTarget))); } }, t)));
  const reg = r.region && regionById(r.region);
  const words = quizzable(r.ingredients.filter((i) => !i.it.includes('(')));
  stage.body.append(
    h('div', { class: 'rv-top' }, h('img', { src: r.image, alt: r.polish_name }), h('div', {}, h('p', { class: 'rv-name', lang: 'it' }, r.italian_name), h('p', {}, soundBtn(r.italian_name), ' ', r.polish_name),
      reg ? h('p', { class: 'lead' }, 'Region: ', h('a', { href: `recipes.html?region=${reg.id}` }, reg.pl)) : h('p', { class: 'lead' }, r.id === 44 ? 'Danie kuchni włosko-amerykańskiej.' : 'Danie znane w całych Włoszech.'),
      h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', onclick: () => cook(r, st) }, 'Gotuj krok po kroku'), flag('favorites', 'W ulubionych', 'Dodaj do ulubionych'), flag('cooked', 'Ugotowane', 'Oznacz jako ugotowane')))),
    h('div', { class: 'rv-main' },
      h('section', {}, h('h2', {}, 'Składniki'), h('ul', { class: 'ingredients' }, r.ingredients.map((i) => h('li', {}, h('label', {}, h('input', { type: 'checkbox' }), h('span', {}, h('b', { lang: 'it' }, i.it), h('small', {}, i.pl))), soundBtn(i.it)))),
        h('div', { class: 'row', style: 'margin-top:1rem' }, h('button', { class: 'btn ghost small', type: 'button', onclick: () => copyList(r) }, 'Kopiuj listę zakupów'), words.length > 1 ? h('button', { class: 'btn ghost small', type: 'button', onclick: () => check(r, words) }, 'Sprawdź się') : null)),
      h('section', {}, h('div', { class: 'step-head' }, h('h2', {}, 'Przygotowanie'), seg), stepsBox)));
}
async function copyList(r) {
  const t = `${r.italian_name}\n${r.ingredients.map((i) => `- ${i.it} (${i.pl})`).join('\n')}`;
  try { await navigator.clipboard.writeText(t); toast('Lista zakupów skopiowana'); } catch { toast('Przeglądarka nie pozwoliła skopiować listy'); }
}
function check(r, words) {
  const stage = openStage(`Składniki: ${r.italian_name}`), pool = quizzable(vocabulary(recipes)).filter((w) => w.group !== 'Czynności w kuchni' && w.group !== 'Naczynia i miary');
  const go = () => runQuiz(stage, { questions: shuffle(words).map((w, i) => (i % 2 ? Q.toIt : Q.toPl)(w, pool)), again: go });
  go();
}
function cook(r, st) {
  let i = 0, lock;
  const stage = openStage(r.italian_name, { onClose: () => { closed = true; lock?.release(); } });
  let closed = false;
  navigator.wakeLock?.request('screen').then((l) => { if (closed) l.release(); else lock = l; }).catch(() => {});
  const timers = st.map((s) => { const m = minutes(s.pl); return m ? timerBtn(m) : null; }); // trwają też po zmianie kroku
  const draw = () => {
    const s = st[i];
    stage.body.replaceChildren(h('div', { class: 'cook' }, h('p', { class: 'quiet' }, `Krok ${i + 1} z ${st.length}`), h('p', { class: 'step-it' }, glossed(s.it, r), ' ', soundBtn(s.it)), h('p', { class: 'step-pl' }, s.pl), h('div', { class: 'row' }, timers),
      h('div', { class: 'row' }, i ? h('button', { class: 'btn ghost', type: 'button', onclick: () => { i--; draw(); } }, 'Wstecz') : null,
        h('button', { class: 'btn', type: 'button', onclick: () => { if (i < st.length - 1) { i++; draw(); speak(st[i].it); } else { update((p) => { if (!p.cooked.includes(r.id)) p.cooked.push(r.id); }); stage.close(); toast('Buon appetito! Danie oznaczone jako ugotowane.'); } } }, i < st.length - 1 ? 'Następny krok' : 'Gotowe, do stołu!'))));
    timers.forEach((t, n) => { if (t) t.hidden = n !== i && !t.classList.contains('run'); if (t) t.style.display = t.hidden ? 'none' : ''; });
  };
  draw();
}
function route() {
  const id = +(location.hash.match(/^#r(\d+)$/)?.[1] || 0), r = recipes.find((x) => x.id === id);
  if (r && !opened) view(r); else if (!r && opened) {
    // „Wstecz” w trybie gotowania zamyka tylko jego okno, a minutniki idą dalej
    const open = $$('dialog[open]');
    if (open.length > 1) { history.pushState(null, '', `#r${opened.id}`); open.at(-1).close(); } else opened.close();
  }
}
getRecipes().then((data) => {
  recipes = data;
  index = new Map(recipes.map((r) => [r.id, fold([r.italian_name, r.polish_name, r.category, r.region ? regionById(r.region).pl : '', ...r.ingredients.flatMap((i) => [i.it, i.pl])].join(' '))]));
  const used = new Set(recipes.map((r) => r.region).filter(Boolean));
  $('#region').append(h('option', { value: '' }, 'wszystkie'), ...REGIONS.filter((r) => used.has(r.id)).map((r) => h('option', { value: r.id }, r.pl)));
  const wanted = new URLSearchParams(location.search).get('region'); if (used.has(wanted)) $('#region').value = wanted;
  ['#q', '#region', '#mine'].forEach((s) => $(s).addEventListener('input', list));
  chips(); list(); route(); addEventListener('hashchange', route);
}).catch((e) => fail($('#list'), e));
