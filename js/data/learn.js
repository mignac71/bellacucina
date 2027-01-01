// Treści do nauki: słowniczek kuchenny, lekcje, zwroty, zdania z lukami, scenki.

// Formy czasowników i słów, które naprawdę występują w przepisach.
// Klikalne w krokach przepisu; grupa "verbs" jest też talią fiszek.
export const VERBS = {
  taglia: 'pokrój', affetta: 'pokrój w plasterki', trita: 'posiekaj', cuoci: 'gotuj, piecz', soffriggi: 'podsmaż',
  rosola: 'obsmaż, zrumień', scola: 'odcedź', mescola: 'wymieszaj', aggiungi: 'dodaj', unisci: 'połącz, dodaj',
  versa: 'wlej', servi: 'podawaj', copri: 'przykryj', sciogli: 'rozpuść', sbatti: 'ubij, roztrzep', monta: 'ubij na pianę',
  impasta: 'zagnieć', stendi: 'rozwałkuj', friggi: 'smaż w tłuszczu', sfuma: 'podlej winem', manteca: 'wymieszaj na kremowo',
  cospargi: 'posyp', condisci: 'dopraw, polej', lascia: 'zostaw', prepara: 'przygotuj', pulisci: 'oczyść', togli: 'zdejmij, wyjmij',
  elimina: 'usuń', forma: 'uformuj (jako rzeczownik: kształt)', arrotola: 'zwiń', riempi: 'napełnij', farcisci: 'nadziej', spolvera: 'oprósz',
  completa: 'wykończ', disponi: 'ułóż', dividi: 'podziel', tosta: 'podpraż, opiecz', infarina: 'obtocz w mące',
  ammolla: 'namocz', lavora: 'wyrabiaj', incorpora: 'wmieszaj', frulla: 'zmiksuj', spennella: 'posmaruj pędzelkiem',
  decora: 'udekoruj', asciuga: 'osusz', sforma: 'wyjmij z formy', alterna: 'układaj na przemian', regola: 'dopraw (do smaku)',
};
export const KITCHEN = {
  padella: 'patelnia', pentola: 'garnek', casseruola: 'rondel', ciotola: 'miska', teglia: 'blacha do pieczenia', forno: 'piekarnik',
  coltello: 'nóż', forchetta: 'widelec', cucchiaio: 'łyżka', cucchiai: 'łyżki', cucchiaini: 'łyżeczki', bicchiere: 'szklanka, kieliszek',
  piatto: 'talerz, danie', frigorifero: 'lodówka', stampo: 'forma do pieczenia', griglia: 'grill, kratka', mestolo: 'chochla',
  fuoco: 'ogień', fiamma: 'płomień', spicchi: 'ząbki (czosnku), cząstki', spicchio: 'ząbek (czosnku)', pizzico: 'szczypta',
  foglie: 'liście', fette: 'plastry', fettine: 'cienkie plasterki', cubetti: 'kostka', sugo: 'sos', impasto: 'ciasto (surowe)', ripieno: 'nadzienie',
  cottura: 'gotowanie', bollore: 'wrzenie', ebollizione: 'wrzenie', scorza: 'skórka (cytrusa)', succo: 'sok', bordi: 'brzegi', bordo: 'brzeg',
};
export const OTHER_WORDS = {
  finché: 'aż, dopóki', circa: 'około', poi: 'potem', quindi: 'następnie', subito: 'od razu', bene: 'dobrze', poco: 'mało, trochę',
  basso: 'niski, mały', vivo: 'żywy (duży ogień)', caldo: 'gorący', calda: 'gorąca', freddo: 'zimny', fredda: 'zimna', tenera: 'miękka', teneri: 'miękkie',
  morbido: 'miękki', croccante: 'chrupiący', croccanti: 'chrupiące', dorati: 'złociste', dorate: 'złociste', dorata: 'złocista', sottili: 'cienkie',
  tritata: 'posiekana', tritato: 'posiekany', tritati: 'posiekane', grattugiato: 'starty', salata: 'osolona, słona', fresco: 'świeży', freschi: 'świeże',
  minuti: 'minuty', ore: 'godziny', ora: 'godzina', notte: 'noc', metà: 'połowa', mezzo: 'pół', mezza: 'pół', senza: 'bez', con: 'z', sopra: 'na, nad',
  prima: 'najpierw, przed', dopo: 'po, później', almeno: 'co najmniej', altri: 'kolejne, inne', ogni: 'każdy', lievitare: 'wyrastać', riposare: 'odpoczywać',
  raffreddare: 'ostygnąć', servire: 'podawać', grandi: 'duże', grande: 'duży', piccoli: 'małe', piccole: 'małe', sale: 'sól', olio: 'olej, oliwa', acqua: 'woda',
};

// Lekcje: krótkie, każda z tabelą i pytaniami. a = poprawna odpowiedź.
export const LESSONS = [
  { id: 'wymowa', title: 'Gnocchi czy „gnoczi”?', goal: 'Przeczytasz na głos każde menu.',
    intro: 'Włoski czyta się prawie tak, jak się pisze. Wystarczy kilka zasad, a najwięcej kłopotu robią litery c, g i sc.',
    table: { head: ['Zapis', 'Czytaj', 'Przykład'], rows: [
      ['ce, ci', 'cze, czi', 'le cime di rapa'], ['che, chi', 'ke, ki', 'la bruschetta'], ['ge, gi', 'dże, dżi', 'il gelato'],
      ['ghe, ghi', 'ge, gi', 'gli spaghetti'], ['gn', 'ń', 'gli gnocchi'], ['gli', 'li (miękko)', 'le tagliatelle'], ['sce, sci', 'sze, szi', 'il prosciutto'], ['sche, schi', 'ske, ski', 'i fiaschi']] },
    tip: 'Podwójna spółgłoska naprawdę brzmi dłużej: penne to makaron, a pene to zupełnie inne słowo.',
    quiz: [
      { q: 'Jak czyta się „bruschetta”?', o: ['brusketta', 'bruszetta', 'brusczetta'], a: 0, e: 'sch przed e i i czyta się „sk”.' },
      { q: 'Jak czyta się „gnocchi”?', o: ['gnoczi', 'ńokki', 'gnokki'], a: 1, e: 'gn to „ń”, a cchi to „kki”.' },
      { q: 'Jak czyta się „prosciutto”?', o: ['proskiutto', 'prosczutto', 'proszutto'], a: 2, e: 'sci przed samogłoską daje „sz”.' },
      { q: 'W którym słowie usłyszysz „dż”?', o: ['funghi', 'gelato', 'spaghetti'], a: 1, e: 'ge i gi to „dże” i „dżi”. Litera h zmienia je w „ge” i „gi”.' },
      { q: 'Jak czyta się „ceci” (ciecierzyca)?', o: ['czeczi', 'keki', 'ceci'], a: 0, e: 'c przed e i i to „cz”.' }] },
  { id: 'rodzajniki', title: 'Il, lo czy la?', goal: 'Dobierzesz rodzajnik do produktu.',
    intro: 'Rzeczownik po włosku prawie zawsze ma przed sobą rodzajnik. Zwykle -o to rodzaj męski, a -a żeński. Słowa na -e trzeba zapamiętać.',
    table: { head: ['Rodzajnik', 'Kiedy', 'Przykład'], rows: [
      ['il', 'męski, większość słów', 'il pomodoro'], ['lo', 'męski przed z, gn, ps lub s + spółgłoska', 'lo zucchero'], ['la', 'żeński', 'la cipolla'], ['l’', 'przed samogłoską', 'l’aglio']] },
    tip: 'Ucz się słowa od razu z rodzajnikiem: nie „sale”, tylko „il sale”.',
    quiz: [
      { q: '___ zucchero', o: ['il', 'lo', 'la'], a: 1, e: 'Przed z stoi lo: lo zucchero.', s: 'lo zucchero' },
      { q: '___ mozzarella', o: ['la', 'il', 'lo'], a: 0, e: 'Końcówka -a, rodzaj żeński.', s: 'la mozzarella' },
      { q: '___ olio', o: ['il', 'lo', 'l’'], a: 2, e: 'Przed samogłoską skracamy do l’.', s: 'l’olio' },
      { q: '___ pane', o: ['la', 'il', 'lo'], a: 1, e: 'Pane jest rodzaju męskiego.', s: 'il pane' },
      { q: '___ carne', o: ['la', 'il', 'l’'], a: 0, e: 'Carne (mięso) jest rodzaju żeńskiego.', s: 'la carne' },
      { q: '___ spinacio', o: ['il', 'la', 'lo'], a: 2, e: 's + spółgłoska, więc lo.', s: 'lo spinacio' }] },
  { id: 'mnoga', title: 'Jeden pomidor, dwa pomidory', goal: 'Zrozumiesz listę składników.',
    intro: 'Włoski nie dodaje końcówki, tylko ją zmienia. Stąd słowa, które znasz z polskiego: panini i zucchini to po włosku liczba mnoga.',
    table: { head: ['Pojedyncza', 'Mnoga', 'Przykład'], rows: [
      ['-o', '-i', 'il pomodoro, i pomodori'], ['-a', '-e', 'la cipolla, le cipolle'], ['-e', '-i', 'il limone, i limoni'], ['lo, l’ (męski)', 'gli', 'lo gnocco, gli gnocchi'], ['wyjątek', '-a', 'l’uovo, le uova']] },
    tip: 'Jedna kanapka to un panino, dwie to due panini.',
    quiz: [
      { q: 'Jeden panino, dwa…', o: ['panini', 'panine', 'paninos'], a: 0, e: '-o zmienia się w -i.', s: 'due panini' },
      { q: 'Liczba mnoga od „la cipolla”', o: ['i cipolli', 'le cipolle', 'le cipolla'], a: 1, e: '-a zmienia się w -e, la w le.', s: 'le cipolle' },
      { q: 'Liczba mnoga od „l’uovo” (jajko)', o: ['gli uovi', 'le uove', 'le uova'], a: 2, e: 'To wyjątek: w liczbie mnogiej jest żeńskie i kończy się na -a.', s: 'le uova' },
      { q: '___ gnocchi', o: ['gli', 'i', 'le'], a: 0, e: 'Przed gn w liczbie mnogiej stoi gli.', s: 'gli gnocchi' },
      { q: 'Liczba mnoga od „il limone”', o: ['i limone', 'i limoni', 'le limone'], a: 1, e: '-e zmienia się w -i.', s: 'i limoni' }] },
  { id: 'rozkazy', title: 'Taglia, cuoci, servi', goal: 'Przeczytasz przepis po włosku.',
    intro: 'Przepisy mówią do ciebie na ty. Czasowniki na -are kończą się wtedy na -a, a te na -ere i -ire na -i.',
    table: { head: ['Bezokolicznik', 'Polecenie', 'Znaczenie'], rows: [
      ['tagliare', 'taglia', 'pokrój'], ['mescolare', 'mescola', 'wymieszaj'], ['cuocere', 'cuoci', 'gotuj'], ['aggiungere', 'aggiungi', 'dodaj'], ['servire', 'servi', 'podawaj'], ['condire', 'condisci', 'dopraw']] },
    tip: 'Zaimek przykleja się na końcu: taglialo to „pokrój go”, a tagliale „pokrój je”.',
    quiz: [
      { q: 'Polecenie od „mescolare”', o: ['mescoli', 'mescola', 'mescolare'], a: 1, e: '-are daje -a.', s: 'mescola' },
      { q: 'Co każe zrobić „scola la pasta”?', o: ['odcedzić makaron', 'posolić makaron', 'ugotować makaron'], a: 0, e: 'scolare to odcedzać.', s: 'scola la pasta' },
      { q: '___ il sale. (dodaj)', o: ['Aggiunge', 'Aggiunga', 'Aggiungi'], a: 2, e: '-ere daje -i.', s: 'Aggiungi il sale' },
      { q: '„Taglia la cipolla e soffriggila” znaczy: pokrój cebulę i…', o: ['podsmaż ją', 'odłóż ją', 'zjedz ją'], a: 0, e: 'soffriggi + la = soffriggila.', s: 'Taglia la cipolla e soffriggila' },
      { q: 'Co robi się na samym końcu?', o: ['soffriggi', 'servi', 'trita'], a: 1, e: 'servi znaczy podawaj.', s: 'servi' }] },
  { id: 'miary', title: 'Due etti di prosciutto', goal: 'Kupisz wędliny na wagę.',
    intro: 'Na targu i w delikatesach liczy się w etto, czyli w porcjach po 100 gramów. Po mierze zawsze stoi di.',
    table: { head: ['Po włosku', 'Ile to', 'Przykład'], rows: [
      ['un etto', '100 g', 'un etto di salame'], ['due etti', '200 g', 'due etti di prosciutto'], ['mezzo chilo', '500 g', 'mezzo chilo di pane'], ['un chilo', '1 kg', 'un chilo di pomodori'], ['un litro', '1 l', 'un litro di latte'], ['un cucchiaio', 'łyżka', 'un cucchiaio d’olio'], ['un pizzico', 'szczypta', 'un pizzico di sale']] },
    tip: 'Un etto e mezzo to 150 gramów.',
    quiz: [
      { q: 'Ile to „tre etti”?', o: ['30 g', '300 g', '3 kg'], a: 1, e: 'Etto to 100 g.', s: 'tre etti' },
      { q: 'Un chilo ___ patate', o: ['di', 'delle', 'a'], a: 0, e: 'Po mierze stoi samo di.', s: 'un chilo di patate' },
      { q: 'Jak poprosić o 250 g?', o: ['due etti', 'mezzo etto', 'due etti e mezzo'], a: 2, e: 'Dwa i pół etto.', s: 'due etti e mezzo' },
      { q: '„Un pizzico di sale” to…', o: ['szczypta soli', 'łyżka soli', 'kilogram soli'], a: 0, e: 'pizzico to szczypta.', s: 'un pizzico di sale' },
      { q: 'Ile to „mezzo chilo”?', o: ['250 g', '1500 g', '500 g'], a: 2, e: 'mezzo to pół.', s: 'mezzo chilo' }] },
  { id: 'nazwy-dan', title: 'Al, alla, ai: co jest w daniu', goal: 'Odczytasz, z czym jest makaron.',
    intro: 'Małe słowo w środku nazwy dania mówi, z czym lub w jakim stylu je podano. To przyimek a zrośnięty z rodzajnikiem.',
    table: { head: ['Forma', 'Skąd', 'Przykład'], rows: [
      ['al', 'a + il', 'pasta al pomodoro'], ['alla', 'a + la', 'saltimbocca alla romana'], ['ai', 'a + i', 'tagliatelle ai funghi'], ['alle', 'a + le', 'linguine alle vongole'], ['agli', 'a + gli', 'risotto agli asparagi'], ['all’', 'a + l’', 'bucatini all’amatriciana']] },
    tip: 'Alla plus przymiotnik znaczy „w stylu”: alla romana to po rzymsku.',
    quiz: [
      { q: 'Pasta ___ pomodoro', o: ['al', 'alla', 'ai'], a: 0, e: 'il pomodoro, więc a + il = al.', s: 'pasta al pomodoro' },
      { q: 'Tagliatelle ___ funghi', o: ['al', 'ai', 'alle'], a: 1, e: 'i funghi, więc ai.', s: 'tagliatelle ai funghi' },
      { q: 'Linguine ___ vongole', o: ['alla', 'ai', 'alle'], a: 2, e: 'le vongole, więc alle.', s: 'linguine alle vongole' },
      { q: 'Co znaczy „alla Milanese”?', o: ['po mediolańsku', 'z Milaną', 'z mlekiem'], a: 0, e: 'W stylu mediolańskim.', s: 'alla Milanese' },
      { q: 'Risotto ___ asparagi', o: ['ai', 'agli', 'alle'], a: 1, e: 'gli asparagi, więc agli.', s: 'risotto agli asparagi' }] },
  { id: 'zamawianie', title: 'Vorrei, czyli poproszę', goal: 'Zamówisz grzecznie całą kolację.',
    intro: 'Vorrei (chciałbym, chciałabym) pasuje do obu płci i brzmi uprzejmie. Voglio (chcę) lepiej zostawić na inne okazje.',
    table: { head: ['Po włosku', 'Po polsku'], rows: [
      ['Vorrei una pizza.', 'Poproszę pizzę.'], ['Per me un’insalata.', 'Dla mnie sałatka.'], ['Posso avere il conto?', 'Czy mogę prosić o rachunek?'], ['Che cosa ci consiglia?', 'Co nam pan/pani poleca?'], ['Senza cipolla, per favore.', 'Bez cebuli, proszę.'], ['Da portare via.', 'Na wynos.']] },
    tip: 'Kolejność dań: antipasto, primo (makaron lub ryż), secondo (mięso lub ryba) z contorno, dolce.',
    quiz: [
      { q: 'Jak najgrzeczniej zamówić kawę?', o: ['Voglio un caffè.', 'Vorrei un caffè.', 'Dammi un caffè.'], a: 1, e: 'Vorrei to forma uprzejma.', s: 'Vorrei un caffè' },
      { q: 'Carbonara to…', o: ['primo', 'secondo', 'dolce'], a: 0, e: 'Makaron jest pierwszym daniem, primo.', s: 'il primo' },
      { q: '„Senza cipolla” znaczy…', o: ['z cebulą', 'tylko cebula', 'bez cebuli'], a: 2, e: 'senza to bez, con to z.', s: 'senza cipolla' },
      { q: 'Chcesz zapłacić. Mówisz:', o: ['Il conto, per favore.', 'Il conte, per favore.', 'Il canto, per favore.'], a: 0, e: 'conto to rachunek, conte to hrabia, canto to śpiew.', s: 'Il conto, per favore' },
      { q: 'Il contorno to…', o: ['rachunek', 'dodatek, np. warzywa', 'kelner'], a: 1, e: 'Dodatek do drugiego dania.', s: 'il contorno' }] },
  { id: 'pulapki', title: 'Słowa, które oszukują', goal: 'Nie zamówisz papryki zamiast pepperoni.',
    intro: 'Niektóre włoskie słowa wyglądają znajomo, a znaczą co innego niż po polsku.',
    table: { head: ['Po włosku', 'Znaczy', 'Nie znaczy'], rows: [
      ['i peperoni', 'papryki', 'kiełbasa pepperoni'], ['il latte', 'mleko', 'kawa latte'], ['la colazione', 'śniadanie', 'kolacja'], ['il melone', 'melon', 'arbuz (l’anguria)'], ['la pasta', 'makaron, ciasto', 'pasta do chleba'], ['il dolce', 'deser', 'dolce vita']] },
    tip: 'Kolacja to la cena, a obiad to il pranzo.',
    quiz: [
      { q: 'Zamawiasz „un latte”. Co dostaniesz?', o: ['kawę z mlekiem', 'szklankę mleka', 'lody mleczne'], a: 1, e: 'latte to mleko. Kawa z mlekiem to caffellatte.', s: 'il latte' },
      { q: '„Pizza con peperoni” jest z…', o: ['papryką', 'ostrą kiełbasą', 'tuńczykiem'], a: 0, e: 'Ostra kiełbasa to salame piccante, a pizza z nią to diavola.', s: 'pizza con peperoni' },
      { q: 'Kiedy jest „la colazione”?', o: ['wieczorem', 'w południe', 'rano'], a: 2, e: 'To śniadanie.', s: 'la colazione' },
      { q: 'Arbuz to po włosku…', o: ['il melone', 'l’anguria', 'la zucca'], a: 1, e: 'zucca to dynia.', s: 'l’anguria' },
      { q: '„La cena” to…', o: ['cena', 'obiad', 'kolacja'], a: 2, e: 'Cena (ile kosztuje) to il prezzo.', s: 'la cena' }] },
];

export const PHRASES = [
  { group: 'W restauracji', items: [
    ['Un tavolo per due, per favore.', 'Stolik dla dwóch osób, proszę.'], ['Ho una prenotazione a nome Kowalski.', 'Mam rezerwację na nazwisko Kowalski.'],
    ['Possiamo vedere il menù?', 'Czy możemy zobaczyć menu?'], ['Qual è il piatto del giorno?', 'Jakie jest danie dnia?'], ['Per me gli gnocchi.', 'Dla mnie gnocchi.'],
    ['Era tutto buonissimo.', 'Wszystko było pyszne.'], ['Il conto, per favore.', 'Poproszę rachunek.'], ['Si può pagare con la carta?', 'Czy można zapłacić kartą?']] },
  { group: 'W barze', items: [
    ['Un caffè, per favore.', 'Espresso, proszę.'], ['Un cappuccino e un cornetto.', 'Cappuccino i rogalik.'], ['Un bicchiere d’acqua naturale.', 'Szklankę wody niegazowanej.'],
    ['Al banco o al tavolo?', 'Przy barze czy przy stoliku?'], ['Quanto pago?', 'Ile płacę?'], ['Da portare via.', 'Na wynos.']] },
  { group: 'Na targu', items: [
    ['Quanto costa al chilo?', 'Ile kosztuje za kilogram?'], ['Vorrei due etti di prosciutto.', 'Poproszę 20 deko szynki.'], ['Sono maturi i pomodori?', 'Czy pomidory są dojrzałe?'],
    ['Posso assaggiare?', 'Czy mogę spróbować?'], ['Basta così, grazie.', 'To wszystko, dziękuję.'], ['Ha un sacchetto?', 'Czy ma pan/pani torebkę?']] },
  { group: 'Alergie i dieta', items: [
    ['Sono allergico alle noci.', 'Mam alergię na orzechy włoskie. (mówi mężczyzna)'], ['Sono allergica alle noci.', 'Mam alergię na orzechy włoskie. (mówi kobieta)'],
    ['Sono allergico alla frutta a guscio.', 'Mam alergię na orzechy wszystkich rodzajów. (mówi mężczyzna)'], ['Sono allergica alla frutta a guscio.', 'Mam alergię na orzechy wszystkich rodzajów. (mówi kobieta)'],
    ['Sono celiaco.', 'Mam celiakię. (mówi mężczyzna; kobieta: celiaca)'], ['C’è del latte in questo piatto?', 'Czy w tym daniu jest mleko?'], ['Avete piatti vegetariani?', 'Czy macie dania wegetariańskie?'], ['Non mangio carne.', 'Nie jem mięsa.']] },
  { group: 'Wspólne gotowanie', items: [
    ['Hai fame?', 'Jesteś głodny? Jesteś głodna?'], ['Mi passi il sale?', 'Podasz mi sól?'], ['Butta la pasta!', 'Wrzucaj makaron!'], ['Assaggia il sugo.', 'Spróbuj sosu.'],
    ['È pronto!', 'Gotowe!'], ['A tavola!', 'Do stołu!'], ['Buon appetito!', 'Smacznego!'], ['Salute!', 'Na zdrowie!']] },
];

// Zdania z lukami: [zdanie, poprawne, złe, złe, złe, tłumaczenie]
export const GAPS = [
  ['Vorrei ordinare ___, per favore.', 'la pizza', 'il treno', 'la finestra', 'il libro', 'Chcę zamówić pizzę, proszę.'],
  ['Posso avere il ___, per favore?', 'conto', 'palazzo', 'treno', 'giardino', 'Czy mogę prosić o rachunek?'],
  ['Vorrei un bicchiere di ___.', 'vino rosso', 'carta', 'telefono', 'cappello', 'Poproszę kieliszek czerwonego wina.'],
  ['Avete ___ vegetariane?', 'opzioni', 'scarpe', 'chiavi', 'borse', 'Czy macie opcje wegetariańskie?'],
  ['Vorrei prenotare un ___ per due.', 'tavolo', 'piatto', 'vestito', 'dolce', 'Chcę zarezerwować stolik dla dwóch osób.'],
  ['Quanto costa il ___?', 'piatto del giorno', 'ponte', 'fiume', 'monte', 'Ile kosztuje danie dnia?'],
  ['___ la pasta in acqua salata.', 'Cuoci', 'Taglia', 'Friggi', 'Grattugia', 'Ugotuj makaron w osolonej wodzie.'],
  ['___ la cipolla con il coltello.', 'Trita', 'Versa', 'Bolli', 'Sciogli', 'Posiekaj cebulę nożem.'],
  ['Sciogli il ___ in padella.', 'burro', 'pane', 'riso', 'pepe', 'Rozpuść masło na patelni.'],
  ['Versa il ___ bianco e lascia evaporare.', 'vino', 'sale', 'formaggio', 'pane', 'Wlej białe wino i odparuj.'],
  ['Cuoci la pizza nel ___.', 'forno', 'frigorifero', 'bicchiere', 'lavandino', 'Upiecz pizzę w piekarniku.'],
  ['Metti il tiramisù in ___ per quattro ore.', 'frigorifero', 'forno', 'padella', 'pentola', 'Wstaw tiramisù do lodówki na cztery godziny.'],
  ['Grattugia il ___ sulla pasta.', 'parmigiano', 'vino', 'latte', 'brodo', 'Zetrzyj parmezan na makaron.'],
  ['Il pesto si fa con il ___.', 'basilico', 'cioccolato', 'caffè', 'miele', 'Pesto robi się z bazylii.'],
  ['Nella carbonara ci sono le ___.', 'uova', 'fragole', 'patate', 'mele', 'W carbonarze są jajka.'],
  ['Il gelato è ___.', 'freddo', 'bollente', 'salato', 'fritto', 'Lody są zimne.'],
  ['Il peperoncino è ___.', 'piccante', 'dolce', 'freddo', 'liquido', 'Papryczka chili jest ostra.'],
  ['Senza ___: sono allergico al latte.', 'formaggio', 'pomodoro', 'aglio', 'basilico', 'Bez sera: mam alergię na mleko.'],
  ['Il caffè senza ___ è amaro.', 'zucchero', 'sale', 'olio', 'aglio', 'Kawa bez cukru jest gorzka.'],
  ['Scola la pasta quando è al ___.', 'dente', 'forno', 'limone', 'sugo', 'Odcedź makaron, gdy jest al dente.'],
  ['Aggiungi un ___ di sale.', 'pizzico', 'litro', 'chilo', 'piatto', 'Dodaj szczyptę soli.'],
  ['Taglia il pane a ___.', 'fette', 'gocce', 'litri', 'foglie', 'Pokrój chleb w kromki.'],
  ['Il risotto alla Milanese è ___.', 'giallo', 'blu', 'nero', 'verde', 'Risotto po mediolańsku jest żółte.'],
  ['Il minestrone è una ___ di verdure.', 'zuppa', 'torta', 'pizza', 'bevanda', 'Minestrone to zupa z warzyw.'],
  ['La mattina faccio ___ al bar.', 'colazione', 'cena', 'pranzo', 'merenda', 'Rano jem śniadanie w barze.'],
  ['La sera mangiamo la ___.', 'cena', 'colazione', 'merenda', 'ricetta', 'Wieczorem jemy kolację.'],
  ['Copri la pentola con il ___.', 'coperchio', 'coltello', 'cucchiaio', 'bicchiere', 'Przykryj garnek pokrywką.'],
  ['Mescola con un ___ di legno.', 'cucchiaio', 'coltello', 'piatto', 'bicchiere', 'Mieszaj drewnianą łyżką.'],
  ['Condisci l’insalata con ___ e aceto.', 'olio', 'latte', 'brodo', 'cioccolato', 'Dopraw sałatę oliwą i octem.'],
  ['Le vongole vengono dal ___.', 'mare', 'bosco', 'giardino', 'forno', 'Małże pochodzą z morza.'],
  ['Inzuppa i savoiardi nel ___.', 'caffè', 'brodo', 'sugo', 'pesto', 'Zamocz biszkopty w kawie.'],
  ['Spolvera il dolce con zucchero a ___.', 'velo', 'forno', 'tavola', 'dente', 'Oprósz deser cukrem pudrem.'],
];

// Scenki: gość ma cel (po polsku), kelner mówi po włosku. Pierwsza odpowiedź jest poprawna.
export const SCENES = [
  { title: 'Kolacja w trattorii', goal: 'Masz rezerwację na nazwisko Rossi. Chcesz niegazowaną wodę i danie bez mięsa.', turns: [
    ['Buonasera! Avete una prenotazione?', 'Dobry wieczór! Mają państwo rezerwację?', [['Sì, a nome Rossi.', 'Tak, na nazwisko Rossi.'], ['No, abbiamo fretta.', 'Nie, spieszy nam się.'], ['Sì, il conto, per favore.', 'Tak, poproszę rachunek.']]],
    ['Acqua naturale o frizzante?', 'Woda niegazowana czy gazowana?', [['Naturale, grazie.', 'Niegazowana, dziękuję.'], ['Frizzante, grazie.', 'Gazowana, dziękuję.'], ['Con il pane, grazie.', 'Z chlebem, dziękuję.']]],
    ['Che cosa desidera come primo?', 'Co życzy pan/pani sobie na pierwsze danie?', [['Le trofie al pesto, per favore.', 'Trofie z pesto, proszę.'], ['Le tagliatelle al ragù, per favore.', 'Tagliatelle z sosem mięsnym, proszę.'], ['Gli spaghetti alla carbonara.', 'Spaghetti carbonara (z guanciale).']]],
    ['Com’era la pasta?', 'Jaki był makaron?', [['Buonissima, grazie!', 'Pyszny, dziękuję!'], ['Alle otto, grazie!', 'O ósmej, dziękuję!'], ['Siamo in due.', 'Jest nas dwoje.']]]] },
  { title: 'Rano w barze', goal: 'Pijesz kawę na stojąco przy barze i chcesz coś słodkiego.', turns: [
    ['Buongiorno, mi dica!', 'Dzień dobry, słucham!', [['Un cappuccino, per favore.', 'Cappuccino, proszę.'], ['Una bistecca, per favore.', 'Stek, proszę.'], ['Buonanotte!', 'Dobranoc!']]],
    ['Al banco o al tavolo?', 'Przy barze czy przy stoliku?', [['Al banco, grazie.', 'Przy barze, dziękuję.'], ['Al tavolo, grazie.', 'Przy stoliku, dziękuję.'], ['Al forno, grazie.', 'Z pieca, dziękuję.']]],
    ['Qualcosa da mangiare?', 'Coś do jedzenia?', [['Sì, un cornetto alla crema.', 'Tak, rogalik z kremem.'], ['Sì, un panino al prosciutto.', 'Tak, kanapkę z szynką.'], ['Sì, un bicchiere d’acqua.', 'Tak, szklankę wody.']]],
    ['Ecco a Lei. Sono tre euro e venti.', 'Proszę bardzo. To będzie trzy euro dwadzieścia.', [['Ecco, tenga il resto.', 'Proszę, reszty nie trzeba.'], ['No, sono le tre e venti.', 'Nie, jest trzecia dwadzieścia.'], ['Sono in vacanza.', 'Jestem na wakacjach.']]]] },
  { title: 'Alergia na orzechy', goal: 'Masz alergię na orzechy włoskie. Zapytaj o składniki i wybierz bezpieczny deser.', turns: [
    ['Ha qualche allergia?', 'Czy ma pan/pani jakieś alergie?', [['Sì, alle noci.', 'Tak, na orzechy włoskie.'], ['Sì, alle nove.', 'Tak, o dziewiątej.'], ['No, nessuna.', 'Nie, żadnych.']]],
    ['Come dolce abbiamo la torta di noci e la panna cotta.', 'Na deser mamy ciasto orzechowe i panna cottę.', [['C’è frutta secca nella panna cotta?', 'Czy w panna cotcie są orzechy i bakalie?'], ['Prendo la torta di noci.', 'Wezmę ciasto orzechowe.'], ['Non ho prenotato.', 'Nie mam rezerwacji.']]],
    ['No, solo panna, zucchero e vaniglia.', 'Nie, tylko śmietanka, cukier i wanilia.', [['Perfetto, prendo quella.', 'Świetnie, wezmę ją.'], ['Allora prendo la torta.', 'To wezmę ciasto.'], ['Mi dispiace, è chiuso.', 'Przykro mi, zamknięte.']]]] },
  { title: 'Zakupy na targu', goal: 'Potrzebujesz kilograma dojrzałych pomidorów na sos i świeżej bazylii.', turns: [
    ['Buongiorno, chi è il prossimo?', 'Dzień dobry, kto następny?', [['Tocca a me!', 'Moja kolej!'], ['È domani!', 'To jutro!'], ['Sono pieno!', 'Najadłem się!']]],
    ['Che cosa Le do?', 'Co podać?', [['Un chilo di pomodori maturi.', 'Kilogram dojrzałych pomidorów.'], ['Un etto di pomodori verdi.', '10 deko zielonych pomidorów.'], ['Un litro di pomodori.', 'Litr pomidorów.']]],
    ['Sono per l’insalata o per il sugo?', 'Na sałatkę czy na sos?', [['Per il sugo.', 'Na sos.'], ['Per l’insalata.', 'Na sałatkę.'], ['Per favore.', 'Proszę.']]],
    ['Altro?', 'Coś jeszcze?', [['Sì, un mazzetto di basilico.', 'Tak, pęczek bazylii.'], ['No, basta così.', 'Nie, to wszystko.'], ['Sì, un pacco di sale.', 'Tak, paczkę soli.']]]] },
  { title: 'Stek we Florencji', goal: 'Chcesz krwisty stek dla dwojga, a do niego pieczone ziemniaki.', turns: [
    ['Siete pronti per ordinare?', 'Są państwo gotowi zamówić?', [['Sì, una fiorentina per due.', 'Tak, stek po florencku dla dwojga.'], ['Sì, una fiorentina per sei.', 'Tak, stek po florencku dla sześciu osób.'], ['No, siamo polacchi.', 'Nie, jesteśmy Polakami.']]],
    ['Come la volete?', 'Jak ma być wysmażony?', [['Al sangue, per favore.', 'Krwisty, proszę.'], ['Ben cotta, per favore.', 'Dobrze wysmażony, proszę.'], ['Ben fredda, per favore.', 'Dobrze schłodzony, proszę.']]],
    ['E come contorno?', 'A jaki dodatek?', [['Patate al forno.', 'Pieczone ziemniaki.'], ['Patate fritte.', 'Frytki.'], ['Un’insalata mista.', 'Sałatkę mieszaną.']]],
    ['Da bere?', 'Do picia?', [['Un quarto di vino rosso.', 'Ćwierć litra czerwonego wina.'], ['Un quarto d’ora.', 'Kwadrans.'], ['Un chilo di pane.', 'Kilogram chleba.']]]] },
  { title: 'Telefon do pizzerii', goal: 'Zamawiasz na wynos dwie margherity na godzinę ósmą.', turns: [
    ['Pizzeria Bella Napoli, buonasera!', 'Pizzeria Bella Napoli, dobry wieczór!', [['Buonasera, vorrei ordinare due pizze.', 'Dobry wieczór, chcę zamówić dwie pizze.'], ['Buonasera, vorrei un tavolo.', 'Dobry wieczór, poproszę stolik.'], ['Buonasera, ho finito.', 'Dobry wieczór, skończyłem.']]],
    ['Certo! Quali pizze?', 'Oczywiście! Jakie pizze?', [['Due margherite.', 'Dwie margherity.'], ['Una margherita.', 'Jedną margheritę.'], ['Dodici margherite.', 'Dwanaście margherit.']]],
    ['Per che ora?', 'Na którą godzinę?', [['Per le otto.', 'Na ósmą.'], ['Per le sette.', 'Na siódmą.'], ['Per tre persone.', 'Dla trzech osób.']]],
    ['Le consegniamo a casa?', 'Dostarczyć do domu?', [['No, passo a ritirarle.', 'Nie, sam/sama odbiorę.'], ['Sì, in via Roma 5.', 'Tak, na ulicę Rzymską 5.'], ['No, sono vegetariano.', 'Nie, jestem wegetarianinem.']]]] },
];

// Pizzaiolo: nazwa włoska z rodzajnikiem niepotrzebnym, polska, kolory/kształt w games.js
export const TOPPINGS = {
  pomodoro: ['pomodoro', 'sos pomidorowy'], mozzarella: ['mozzarella', 'mozzarella'], prosciutto: ['prosciutto cotto', 'szynka gotowana'],
  funghi: ['funghi', 'pieczarki'], olive: ['olive nere', 'czarne oliwki'], carciofi: ['carciofi', 'karczochy'], basilico: ['basilico', 'bazylia'],
  salame: ['salame piccante', 'ostre salami'], cipolla: ['cipolla', 'cebula'], rucola: ['rucola', 'rukola'], acciughe: ['acciughe', 'anchois'], peperoni: ['peperoni', 'papryka'],
};
export const PIZZAS = {
  'una margherita': ['pomodoro', 'mozzarella', 'basilico'], 'una diavola': ['pomodoro', 'mozzarella', 'salame'],
  'una prosciutto e funghi': ['pomodoro', 'mozzarella', 'prosciutto', 'funghi'], 'una napoletana': ['pomodoro', 'mozzarella', 'acciughe'],
  'una capricciosa': ['pomodoro', 'mozzarella', 'prosciutto', 'funghi', 'carciofi', 'olive'],
};

// Kategorie słówek ze składników (reszta trafia do "Inne").
export const GROUPS = {
  'Warzywa, owoce i zioła': 'pomodori pomodoro aglio cipolla carota carote sedano prezzemolo melanzane basilico limone zucchine rosmarino spinaci salvia piselli patate carciofi menta origano rucola melone finocchietto|finocchietto selvatico|cavolo nero|cime di rapa|funghi|funghi porcini|olive|olive nere|capperi|fagioli|fagioli borlotti|fagioli cannellini|amarene',
  'Mięso i ryby': 'guanciale salsiccia pancetta pollo prosciutto maiale sarde acciughe vongole arselle calamari tonno crostacei pesce baccalà polpo gamberi pesciolini|carne macinata|ragù di carne|ragù di cinghiale|frutti di mare|prosciutto crudo|prosciutto cotto|scaloppine di vitello|stinco di vitello|costoletta di vitello|bistecca di manzo|arrosto di vitello|pesce misto|fettine di vitello|carne di manzo cruda|nero di seppia',
  'Nabiał i jajka': 'uova parmigiano burro panna mozzarella pecorino ricotta latte formaggio mascarpone gorgonzola fontina albumi|pecorino romano|ricotta salata|provolone del Monaco|burro chiarificato|mozzarella di bufala|tuorli d\'uovo',
  'Makaron, ryż i pieczywo': 'spaghetti fettuccine tagliatelle bucatini penne rigatoni maccheroni trofie ditalini tortellini ravioli cannelloni orecchiette pappardelle linguine fregola agnolotti cavatelli riso pasta pane farina lievito impasto semolino pangrattato|riso arborio|sfoglia di pasta|gnocchi di patate|pane raffermo|pane rustico|farina di ceci|maccheroni alla chitarra',
  'Przyprawy, sosy i buliony': 'peperoncino pepe zafferano sale aceto brodo besciamella cannella strutto maionese acqua gremolata|pepe nero|olio d\'oliva|noce moscata|passata di pomodoro|salsa di pomodoro|sugo di pomodoro|brodo di carne|brodo di pollo|sale grosso|olio per friggere|vino rosso|vino bianco',
  'Słodkości i kawa': 'zucchero uvetta pinoli savoiardi caffè cacao marsala gelatina vaniglia canditi cioccolato marzapane mandorle miele zuccherini|frutta candita|pan di Spagna|pasta choux|crema pasticcera|zucchero a velo|amarene sciroppate|pasta sfoglia|pasta frolla|pasta lievitata|sciroppo al rum|estratto di mandorla|glassa di zucchero|vino Marsala|salsa di frutti di bosco|palline di pasta fritta',
};
