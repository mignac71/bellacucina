import { $, h, getRecipes, fail, progress, stats, wordState, vocabulary, DECKS, BADGES, KEYS, streak, dayKey, plural, toast, ICON } from './core.js';
import { REGIONS } from './data/regions.js';
import { renderMap } from './map.js';

const JARS = [['Nowe', 'powtórka od razu lub jutro'], ['Poznane', 'co 2 dni'], ['Oswojone', 'co 4 dni'], ['Mocne', 'co 9 dni'], ['Na stałe', 'co 21 dni']];
const jar = (share, n) => `<svg viewBox="0 0 100 130" role="img" aria-label="${n}"><rect x="22" y="4" width="56" height="14" rx="3" fill="var(--pomodoro)"/><path id="j" d="M26 20h48v8q14 6 14 20v66q0 12-12 12H24q-12 0-12-12V48q0-14 14-20z" fill="var(--mark-rest)"/><clipPath id="c${n}-${Math.round(share * 1000)}"><rect x="0" y="${126 - share * 98}" width="100" height="130"/></clipPath><path d="M26 20h48v8q14 6 14 20v66q0 12-12 12H24q-12 0-12-12V48q0-14 14-20z" fill="var(--mark)" clip-path="url(#c${n}-${Math.round(share * 1000)})"/></svg>`.replace(' id="j"', '');
function heat(p) {
  const today = new Date(), dow = (today.getDay() + 6) % 7, days = 12 * 7 - (6 - dow);
  return h('div', { class: 'scroll' }, h('div', { class: 'heat', role: 'img', 'aria-label': `Aktywność z ostatnich 12 tygodni: ${Object.keys(p.days).length} dni z nauką` }, Array.from({ length: days }, (_, i) => {
    const k = dayKey(i - days + 1), n = p.days[k] || 0;
    return h('i', { class: n > 30 ? 'l3' : n > 10 ? 'l2' : n ? 'l1' : '', title: `${k.split('-').reverse().join('.')}: ${n} ${plural(n, 'odpowiedź', 'odpowiedzi', 'odpowiedzi')}` });
  })));
}
function draw(recipes) {
  const p = progress(), all = stats(), words = vocabulary(recipes), counts = [0, 0, 0, 0, 0, 0];
  words.forEach((w) => { counts[wordState(w.it, all).box]++; });
  const max = Math.max(1, ...counts.slice(1)), met = words.length - counts[0], days = streak(p), got = Object.keys(p.regions).length, acc = p.totalAnswers ? Math.round((p.correctAnswers / p.totalAnswers) * 100) : null;
  const map = h('div', { class: 'mapbox' }); renderMap(map);
  const fig = (v, t) => h('div', {}, h('b', {}, v), t);
  const groups = DECKS.map((g) => { const ws = words.filter((w) => w.group === g); return { g, n: ws.length, known: ws.filter((w) => wordState(w.it, all).box >= 3).length, seen: ws.filter((w) => wordState(w.it, all).box > 0).length }; }).filter((x) => x.n);
  $('#out').replaceChildren(...[
    h('div', { class: 'figures' }, fig(met, `${plural(met, 'słówko', 'słówka', 'słówek')} w nauce`), fig(days, `${plural(days, 'dzień', 'dni', 'dni')} z rzędu`), fig(`${got} z 20`, 'regionów'), fig(p.cooked.length, `${plural(p.cooked.length, 'ugotowane danie', 'ugotowane dania', 'ugotowanych dań')}`), acc == null ? null : fig(`${acc}%`, 'dobrych odpowiedzi')),
    met ? null : h('p', {}, 'Tu pojawią się twoje słówka. ', h('a', { href: 'flashcards.html#fiszki' }, 'Zacznij od dziesięciu fiszek'), '.'),
    h('section', {}, h('h2', {}, 'Spiżarnia słówek'), h('p', { class: 'lead' }, 'Każda dobra odpowiedź w terminie przesuwa słowo do kolejnego słoika, a pomyłka cofa je do pierwszego.'), h('div', { class: 'jars', style: 'margin-top:1.25rem' }, JARS.map(([t, s], i) => h('div', { class: 'jar', title: `${t}: ${counts[i + 1]}` }, h('div', { html: jar(counts[i + 1] / max, `${i}${counts[i + 1]}`) }), h('b', {}, counts[i + 1]), t, h('br'), h('small', {}, s))))),
    h('section', {}, h('h2', {}, 'Słówka według tematów'), h('div', { class: 'bars' }, groups.map((x) => h('div', { class: 'bar', title: `${x.g}: umiesz ${x.known}, w nauce ${x.seen - x.known}, przed tobą ${x.n - x.seen}` }, h('span', { class: 'name' }, x.g), h('span', { class: 'track' }, x.seen ? h('i', { style: `width:${(x.seen / x.n) * 100}%` }) : null, x.seen < x.n ? h('i', { class: 'rest', style: 'flex:1' }) : null), h('span', { class: 'val' }, `${x.seen} z ${x.n}`)))), h('p', { class: 'legend' }, h('span', {}, h('i', { style: 'background:var(--mark)' }), 'poznane'), h('span', {}, h('i', { style: 'background:var(--mark-rest)' }), 'jeszcze przed tobą'))),
    h('div', { class: 'two' }, h('section', {}, h('h2', {}, 'Podróż'), map, h('p', { class: 'legend' }, h('span', {}, h('i', { style: 'background:var(--basilico)' }), 'zdobyte'), h('span', {}, h('i', { style: 'background:var(--carta-light)' }), 'do zdobycia')), got < 20 ? h('p', {}, h('a', { href: 'index.html' }, `Następny przystanek: ${REGIONS.find((r) => !p.regions[r.id]).pl}`)) : null),
      h('section', {}, h('h2', {}, 'Ostatnie 12 tygodni'), heat(p), h('p', { class: 'legend' }, 'Odpowiedzi dziennie:', h('span', {}, h('i', { style: 'background:var(--mark-rest)' }), 'brak'), [['l1', '1–10'], ['l2', '11–30'], ['l3', 'ponad 30']].map(([c, t]) => h('span', {}, h('i', { class: c }), t))))),
    h('section', {}, h('h2', {}, 'Odznaki'), h('ul', { class: 'badges' }, BADGES.map(([id, t, d]) => { const on = p.badges.includes(id); return h('li', { class: on ? '' : 'off' }, h('span', { class: 'tick', html: on ? ICON.check : '' }), h('div', {}, h('b', {}, t), h('small', {}, d))); }))),
    h('section', {}, h('h2', {}, 'Twoje dane'), h('p', { class: 'lead' }, 'Wszystko jest zapisane w tej przeglądarce. Pobierz plik, żeby przenieść postępy na inne urządzenie.'), h('div', { class: 'row', style: 'margin-top:1rem' }, h('button', { class: 'btn', type: 'button', onclick: exportData }, 'Pobierz postępy'),
      h('button', { class: 'btn ghost', type: 'button', onclick: () => file.click() }, 'Wczytaj z pliku'), h('button', { class: 'btn ghost', type: 'button', onclick: () => { if (confirm('Usunąć wszystkie postępy, słówka i wyniki graczy z tej przeglądarki? Tego nie da się cofnąć.')) { KEYS.forEach((k) => localStorage.removeItem(k)); location.reload(); } } }, 'Usuń postępy'))),
  ].filter(Boolean));
  const file = h('input', { type: 'file', accept: 'application/json', onchange: async () => {
    try {
      const d = JSON.parse(await file.files[0].text()); if (d?.app !== 'bella-cucina' || !d.data || typeof d.data !== 'object') throw 0;
      if (!confirm('Wczytany plik zastąpi obecne postępy. Kontynuować?')) return;
      for (const k of KEYS) { if (typeof d.data[k] === 'string') localStorage.setItem(k, d.data[k]); else if (k !== 'bellaDarkMode') localStorage.removeItem(k); }
      location.reload();
    } catch { toast('To nie jest plik z postępami Bella Cucina'); }
  } });
}
function exportData() {
  const data = {}; KEYS.forEach((k) => { const v = localStorage.getItem(k); if (v != null) data[k] = v; });
  const url = URL.createObjectURL(new Blob([JSON.stringify({ app: 'bella-cucina', date: dayKey(), data }, null, 2)], { type: 'application/json' }));
  h('a', { href: url, download: `bella-cucina-${dayKey()}.json` }).click(); setTimeout(() => URL.revokeObjectURL(url), 1000); toast('Plik z postępami pobrany');
}
getRecipes().then(draw).catch((e) => fail($('#out'), e));
