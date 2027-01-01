// Mapa Włoch: kolor mówi, co już zdobyte; wybór regionu oddaje na zewnątrz.
import { h, progress, soundBtn, openStage, sample, shuffle, update, quizzable, vocabulary, canSpeak, plural } from './core.js';
import { REGIONS, VIEWBOX } from './data/regions.js';
import { Q, runQuiz } from './quiz.js';

const NS = 'http://www.w3.org/2000/svg';
export function renderMap(host, { onPick, selected } = {}) {
  const done = progress().regions;
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', VIEWBOX); svg.setAttribute('class', 'italy'); svg.setAttribute('role', 'group'); svg.setAttribute('aria-label', 'Mapa regionów Włoch');
  for (const r of REGIONS) {
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', r.path); p.dataset.id = r.id;
    p.setAttribute('class', `region${done[r.id] ? ' done' : ''}${r.id === selected ? ' on' : ''}`);
    const t = document.createElementNS(NS, 'title'); t.textContent = `${r.pl}${done[r.id] ? ' (zdobyty)' : ''}`; p.append(t);
    if (onPick) {
      p.setAttribute('tabindex', '0'); p.setAttribute('role', 'button'); p.setAttribute('aria-label', t.textContent);
      const go = () => { svg.querySelector('.on')?.classList.remove('on'); p.classList.add('on'); svg.append(p); onPick(r); };
      p.addEventListener('click', go);
      p.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); p.focus(); } });
    }
    svg.append(p);
  }
  const on = svg.querySelector('.on'); if (on) svg.append(on);
  host.replaceChildren(svg);
}
export function regionCard(r, recipes, refresh) {
  const dishes = recipes.filter((x) => x.region === r.id), got = progress().regions[r.id];
  return h('article', { class: 'region-card' },
    h('div', { class: 'region-name' }, h('h2', {}, r.pl), h('span', { lang: 'it' }, r.it === r.pl ? '' : r.it, soundBtn(r.it))),
    h('p', {}, r.text),
    dishes.length ? h('div', { class: 'region-dishes' }, dishes.slice(0, 4).map((d) => h('a', { href: `recipes.html#r${d.id}`, title: d.polish_name }, h('img', { src: d.image, alt: '', loading: 'lazy' }), h('span', { lang: 'it' }, d.italian_name)))) : null,
    h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', onclick: () => regionLesson(r, recipes, refresh) }, got ? 'Powtórz region' : 'Zdobądź region'),
      dishes.length ? h('a', { class: 'link', href: `recipes.html?region=${r.id}` }, `${dishes.length} ${plural(dishes.length, 'przepis', 'przepisy', 'przepisów')}`) : null));
}
export function regionLesson(r, recipes, refresh) {
  const stage = openStage(r.pl, { onClose: refresh });
  const pool = [...quizzable(vocabulary(recipes)), ...REGIONS.flatMap((x) => x.words)];
  const start = () => {
    const ws = quizzable(r.words), dishes = sample(recipes.filter((x) => x.region === r.id), 2);
    const qs = [...ws.map((w) => Q.toPl(w, REGIONS.flatMap((x) => x.words))), ...sample(ws, 2).map((w) => (canSpeak() ? Q.listen : Q.toIt)(w, pool)), ...dishes.map((d) => Q.dish(d, recipes))];
    qs.forEach((q) => { delete q.word; }); // słówka regionów mają rodzajniki, nie mieszają się z talią
    const capitals = sample(REGIONS.filter((x) => x.id !== r.id), 3);
    const opts = shuffle([r, ...capitals]);
    qs.push({ type: 'choice', ask: 'Jakie miasto jest stolicą regionu?', big: r.pl, options: opts.map((x) => ({ text: x.capital })), answer: opts.indexOf(r), note: `Stolica: ${r.capital}.` });
    runQuiz(stage, { questions: qs, pass: 0.7, again: start, onDone: ({ passed }) => { if (passed) update((p) => { p.regions[r.id] ||= new Date().toISOString().slice(0, 10); }); } });
  };
  stage.body.replaceChildren(h('div', { class: 'intro' }, h('p', { class: 'lead' }, r.text), h('p', {}, 'Przejrzyj pięć słów, a potem odpowiedz na kilka pytań.'),
    h('ul', { class: 'wordlist' }, r.words.map((w) => h('li', {}, soundBtn(w.it), h('b', { lang: 'it' }, w.it), h('span', {}, w.pl)))),
    h('button', { class: 'btn', type: 'button', onclick: start }, 'Zaczynam')));
}
