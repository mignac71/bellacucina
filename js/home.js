import { $, h, getRecipes, fail, progress, update, stats, isDue, wordState, vocabulary, quizzable, withSeed, sample, dayKey, streak, plural, openStage, speak, regionById, canSpeak } from './core.js';
import { REGIONS } from './data/regions.js';
import { GAPS } from './data/learn.js';
import { renderMap, regionCard } from './map.js';
import { Q, runQuiz } from './quiz.js';

let recipes, current;
const pick = (r) => { current = r.id; $('#region').replaceChildren(regionCard(r, recipes, refresh)); };
function refresh() {
  const done = Object.keys(progress().regions).length;
  $('#map-count').textContent = done ? `Masz już ${done} z ${REGIONS.length}.` : '';
  renderMap($('#map'), { onPick: pick, selected: current }); pick(regionById(current)); today();
}
function daily() {
  const stage = openStage('Danie dnia', { onClose: refresh });
  const start = () => {
    const day = dayKey();
    const qs = withSeed(day, () => {
      const pool = quizzable(vocabulary(recipes)), w = sample(pool, 3), d = sample(recipes, 2), withRegion = sample(recipes.filter((r) => r.region), 1)[0];
      return [Q.toPl(w[0], pool), Q.dish(d[0], recipes), Q.gap(sample(GAPS, 1)[0]), Q.toIt(w[1], pool), Q.region(withRegion, recipes), Q.tiles(w[2])];
    });
    runQuiz(stage, { questions: qs, again: start, onDone: ({ good }) => update((p) => { p.daily[day] = Math.max(good, p.daily[day] || 0); }) });
  };
  start();
}
function today() {
  const p = progress(), all = stats(), due = vocabulary(recipes).filter((w) => isDue(w.it, all)).length;
  const got = p.daily[dayKey()], days = streak(p), dish = withSeed(`danie${dayKey()}`, () => sample(recipes, 1)[0]);
  $('#today').replaceChildren(
    h('div', { class: 'daily' }, h('h3', {}, 'Sześć pytań na dziś'), h('p', {}, got != null ? `Dzisiejszy wynik: ${got} z 6.` : 'Słowa, zdjęcia i regiony. Jutro będą nowe.'),
      days > 0 ? h('p', {}, `Uczysz się ${days} ${plural(days, 'dzień', 'dni', 'dni')} z rzędu.`) : null, h('button', { class: 'btn', type: 'button', onclick: daily }, got != null ? 'Popraw wynik' : 'Zaczynam')),
    h('div', {}, h('h3', {}, due ? `${due} ${plural(due, 'słówko czeka', 'słówka czekają', 'słówek czeka')} na powtórkę` : 'Poznaj nowe słówka'), h('p', {}, due ? 'Krótka powtórka teraz oszczędzi naukę od nowa.' : 'Fiszki same przypomną o powtórce w dobrym momencie.'), h('a', { class: 'btn', href: 'flashcards.html#fiszki' }, due ? 'Powtarzam' : 'Otwórz fiszki')),
    h('a', { class: 'dish', href: `recipes.html#r${dish.id}` }, h('img', { src: dish.image, alt: '' }), h('div', {}, 'A może dziś ugotujesz', h('h3', { lang: 'it' }, dish.italian_name))));
}
function topWords() {
  const by = {};
  recipes.forEach((r) => { const seen = new Set(); r.ingredients.forEach((i) => { if (seen.has(i.pl)) return; seen.add(i.pl); const e = (by[i.pl] ||= { pl: i.pl, n: 0, its: {} }); e.n++; e.its[i.it] = (e.its[i.it] || 0) + 1; }); });
  const top = Object.values(by).sort((a, b) => b.n - a.n).slice(0, 12), max = top[0].n, all = stats();
  const pls = new Set(top.map((t) => t.pl)), touched = recipes.filter((r) => r.ingredients.some((i) => pls.has(i.pl))).length;
  $('#top-lead').textContent = `Przynajmniej jedno z nich znajdziesz w ${touched} ze ${recipes.length} przepisów. Liczba przy pasku mówi, w ilu daniach występuje składnik. Dotknij, żeby posłuchać.`;
  $('#top-words').replaceChildren(h('div', { class: 'bars' }, top.map((t) => {
    const it = Object.entries(t.its).sort((a, b) => b[1] - a[1])[0][0], known = wordState(it, all).box >= 3;
    return h('button', { class: 'bar', type: 'button', title: `${it}: ${t.n} ${plural(t.n, 'przepis', 'przepisy', 'przepisów')}`, onclick: () => speak(it) }, h('span', { class: 'name' }, h('b', { lang: 'it' }, it), h('small', {}, t.pl)), h('span', { class: 'track' }, h('i', { style: `width:${(t.n / max) * 100}%` })), h('span', { class: 'val' }, `${t.n}${known ? ', umiesz' : ''}`));
  })));
}
getRecipes().then((r) => {
  recipes = r;
  const done = progress().regions;
  current = (['lazio', 'campania', 'sicily', 'tuscany', 'liguria'].find((x) => !done[x])) || REGIONS.find((x) => !done[x.id])?.id || 'lazio';
  refresh(); topWords();
}).catch((e) => fail($('#today'), e));
