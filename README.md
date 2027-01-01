# Bella Cucina

Strona do nauki włoskiego przez gotowanie, po polsku. Bez serwera, bez kont i bez kroku budowania: czysty HTML, CSS i JavaScript.

## Co jest w środku

- **Podróż** (`index.html`): mapa Włoch, na której zdobywa się 20 regionów, sześć pytań na dziś i wykres najczęstszych składników.
- **Przepisy** (`recipes.html`): 100 przepisów po włosku i po polsku, wyszukiwarka, tłumaczenie słów po dotknięciu, minutniki, tryb gotowania.
- **Nauka** (`flashcards.html`): fiszki z powtórkami w odstępach, 8 lekcji, zwroty, słownik.
- **Gry** (`game.html`): 14 gier, między innymi Pizzaiolo, targ, scenki w restauracji i maraton.
- **Postępy** (`progress.html`): słoiki słówek, kalendarz, mapa, odznaki, zapis i wczytanie postępów z pliku.

## Uruchomienie

Strona używa modułów JavaScript, więc nie zadziała otwarta wprost z dysku. W katalogu projektu:

    python3 -m http.server 8000

i otwórz `http://localhost:8000`. Na GitHub Pages działa bez zmian.

## Gdzie co zmienić

| Plik | Zawartość |
| --- | --- |
| `data/recipes.json` | przepisy: nazwy, składniki, kategoria, region, zdjęcie |
| `js/instructions.js` | kroki; każde zdanie włoskie musi mieć odpowiednik polski na tej samej pozycji |
| `js/data/regions.js` | mapa, opisy regionów i ich słowa |
| `js/data/learn.js` | lekcje, zwroty, zdania z lukami, scenki, pizze |
| `js/core.js` | postępy, powtórki, wymowa, wspólne elementy |
| `js/quiz.js` | silnik pytań |
| `css/style.css` | wygląd, jasny i ciemny motyw |

Po dodaniu nowego pliku dopisz go w `sw.js` i zwiększ numer w `CACHE`, żeby działał bez internetu.

Postępy są zapisywane tylko w przeglądarce (`localStorage`). Wymowa korzysta z włoskiego głosu w systemie użytkownika.

## Licencje

Mapa: @svg-maps/italy, Victor Cazanave, CC BY 4.0. Kroje Shrikhand i Alegreya Sans: SIL OFL, teksty licencji w `fonts/`.
