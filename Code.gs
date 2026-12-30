const SHEETS = {
  Packing: ['id', 'name', 'category', 'packed'],
  Timeline: ['id', 'date', 'task', 'category', 'status'],
  Itinerary: ['id', 'day', 'date', 'time', 'title', 'district', 'category', 'notes', 'done'],
  JetLag: ['id', 'stage', 'dayLabel', 'timeWindow', 'action', 'notes', 'done'],
  Budget: ['id', 'category', 'item', 'estimated', 'actual', 'currency', 'note'],
  Locations: ['id', 'name', 'ko', 'category', 'lat', 'lng', 'note'],
};

const DEFAULT_LOCATIONS = [
  ['m1', 'Lotnisko Incheon (T1/T2)', '인천국제공항', 'Transport', 37.4602, 126.4407, 'Przylot z Helsinek (Finnair) / start AREX do Seulu'],
  ['m2', 'Dworzec Seul (AREX / KTX)', '서울역', 'Transport', 37.5547, 126.9707, 'Główny węzeł kolejowy i przesiadka z AREX'],
  ['m3', 'Nocleg Seul (Myeongdong / Euljiro)', '을지로입구역', 'Hotel', 37.5660, 126.9826, 'Baza wypadowa w centrum Seulu (do uzupełnienia)'],
  ['m4', 'Pałac Gyeongbokgung', '경복궁', 'Atrakcja', 37.5796, 126.9770, 'Świetne światło poranne, foto architektury'],
  ['m5', 'Bukchon Hanok Village', '북촌한옥마을', 'Atrakcja', 37.5826, 126.9830, 'Wąskie uliczki hanok — najlepiej o świcie'],
  ['m6', 'Seongsu-dong', '성수동', 'Jedzenie', 37.5445, 127.0560, 'Kawiarnie, street photo i lokalne miejsca solo'],
];

function jsonResponse(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

function ensureSheetWithDefaults(ss, name, rows, textCols) {
  let sheet = ss.getSheetByName(name);
  if (sheet) return sheet;

  sheet = ss.insertSheet(name);
  const headers = SHEETS[name];
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
  if (rows && rows.length) {
    if (textCols) {
      sheet.getRange(2, textCols.startCol, rows.length, textCols.numCols).setNumberFormat('@');
    }
    sheet.getRange(2, 1, rows.length, headers.length).setValues(rows);
  }
  sheet.setFrozenRows(1);
  return sheet;
}

function ensureLocationsSheet(ss) {
  return ensureSheetWithDefaults(ss, 'Locations', DEFAULT_LOCATIONS);
}

function readSheet(ss, name) {
  const sheet = ss.getSheetByName(name);
  if (!sheet || sheet.getLastRow() < 2) return [];
  const headers = SHEETS[name];
  const rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, headers.length).getValues();
  const tz = ss.getSpreadsheetTimeZone();
  return rows.map((row) => {
    const obj = {};
    headers.forEach((h, i) => {
      let val = row[i];
      if (val instanceof Date) {
        val = h === 'time'
          ? Utilities.formatDate(val, tz, 'HH:mm')
          : Utilities.formatDate(val, tz, 'yyyy-MM-dd');
      }
      obj[h] = val;
    });
    return obj;
  });
}

function doGet(e) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    ensureLocationsSheet(ss);
    ensureSheetWithDefaults(ss, 'Itinerary', DEFAULT_SEED.Itinerary, { startCol: 3, numCols: 2 });
    ensureSheetWithDefaults(ss, 'JetLag', DEFAULT_SEED.JetLag);
    const target = e && e.parameter && e.parameter.sheet;
    if (target && SHEETS[target]) {
      return jsonResponse({ data: readSheet(ss, target) });
    }
    const result = {};
    Object.keys(SHEETS).forEach((name) => {
      result[name] = readSheet(ss, name);
    });
    return jsonResponse(result);
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message });
  }
}

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents);
    const { sheet: sheetName, action, item, id } = body;
    if (!SHEETS[sheetName]) {
      return jsonResponse({ ok: false, error: 'Unknown sheet' });
    }

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = sheetName === 'Locations'
      ? ensureLocationsSheet(ss)
      : sheetName === 'Itinerary'
        ? ensureSheetWithDefaults(ss, 'Itinerary', DEFAULT_SEED.Itinerary, { startCol: 3, numCols: 2 })
        : sheetName === 'JetLag'
          ? ensureSheetWithDefaults(ss, 'JetLag', DEFAULT_SEED.JetLag)
          : ss.getSheetByName(sheetName);
    if (!sheet) {
      return jsonResponse({ ok: false, error: 'Sheet not initialized. Run setupSheet() first.' });
    }
    const headers = SHEETS[sheetName];

    if (action === 'create') {
      const record = { ...item, id: item.id || Utilities.getUuid() };
      const row = headers.map((h) => (record[h] !== undefined ? record[h] : ''));
      sheet.appendRow(row);
      return jsonResponse({ ok: true, item: record });
    }

    const lastRow = sheet.getLastRow();
    if (lastRow < 2) return jsonResponse({ ok: false, error: 'Not found' });

    const targetId = String(id || (item && item.id) || '');
    const ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues().flat().map(String);
    const idx = ids.indexOf(targetId);
    if (idx === -1) return jsonResponse({ ok: false, error: 'Not found' });

    const rowNumber = idx + 2;

    if (action === 'update') {
      const current = sheet.getRange(rowNumber, 1, 1, headers.length).getValues()[0];
      const updated = headers.map((h, i) => (item[h] !== undefined ? item[h] : current[i]));
      sheet.getRange(rowNumber, 1, 1, headers.length).setValues([updated]);
      return jsonResponse({ ok: true, item: { ...item, id: targetId } });
    }

    if (action === 'delete') {
      sheet.deleteRow(rowNumber);
      return jsonResponse({ ok: true, id: targetId });
    }

    return jsonResponse({ ok: false, error: 'Unknown action' });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message });
  }
}

const DEFAULT_SEED = {
    Packing: [
      ['p1', 'Paszport (ważny min. 6 mies.)', 'Dokumenty', false],
      ['p2', 'Karta wielowalutowa (Revolut) + zapasowa karta + gotówka PLN/EUR', 'Dokumenty', false],
      ['p3', 'Potwierdzenia lotów (GDN–HEL–ICN) i noclegu w Seulu (PDF offline)', 'Dokumenty', false],
      ['p4', 'Polisa ubezpieczenia turystycznego (KL/NNW)', 'Dokumenty', false],
      ['p5', 'Nikon D750 + obiektywy (50mm f/1.8, 14mm f/2.8, 70-300mm)', 'Elektronika', false],
      ['p6', 'Zapasowe baterie EN-EL15 do Nikona + ładowarka (trzymać w cieple)', 'Elektronika', false],
      ['p7', 'Karty SD + etui + czytnik / backup zdjęć', 'Elektronika', false],
      ['p8', 'Powerbank (obowiązkowo w bagażu podręcznym!)', 'Elektronika', false],
      ['p9', 'Ładowarki i kable USB-C + adapter C/F (w Korei jak w PL)', 'Elektronika', false],
      ['p10', 'Gruszka/ściereczka do optyki i pokrowiec przeciwdeszczowy/śniegowy', 'Elektronika', false],
      ['p11', 'Ciepła kurtka puchowa / wiatroszczelna (koniec lutego w Seulu ok. -3 do 6°C)', 'Ubrania', false],
      ['p12', 'Bielizna termoaktywna (góra + dół)', 'Ubrania', false],
      ['p13', 'Bluza/sweter wełniany lub polar (warstwa pośrednia)', 'Ubrania', false],
      ['p14', 'Ciepła czapka, komin/szalik i rękawiczki (wygodne do obsługi D750)', 'Ubrania', false],
      ['p15', 'Wygodne, ciepłe buty na długie spacery po mieście', 'Ubrania', false],
      ['p16', 'Krem ochronny do twarzy/rąk + pomadka (mroźne, suche powietrze)', 'Inne', false],
      ['p17', 'Leki stałe, podstawowa apteczka + ogrzewacze chemiczne do rąk', 'Inne', false],
    ],
    Timeline: [
      ['t1', '2027-01-10', 'Rezerwacja lotu solo (Gdańsk → Helsinki → Seul) i noclegu w centrum Seulu', 'Logistyka', 'Do zrobienia'],
      ['t2', '2027-01-20', 'Wykupienie ubezpieczenia turystycznego (KL/NNW) dla 1 osoby', 'Formalności', 'Do zrobienia'],
      ['t3', '2027-01-25', 'Testy i doładowanie karty Revolut + ustawienie limitów', 'Finanse', 'Do zrobienia'],
      ['t4', '2027-02-05', 'Zakup i konfiguracja eSIM (internet w Seulu)', 'Łączność', 'Do zrobienia'],
      ['t5', '2027-02-10', 'Instalacja i konfiguracja aplikacji: Naver Map, Papago, KakaoT, Subway Korea', 'Aplikacje', 'Do zrobienia'],
      ['t6', '2027-02-15', 'Przegląd Nikon D750, format kart SD i ładowanie wszystkich baterii', 'Sprzęt', 'Do zrobienia'],
      ['t7', '2027-02-18', 'Wypełnienie e-Arrival Card online (maks. 3 dni przed przylotem)', 'Formalności', 'Do zrobienia'],
      ['t8', '2027-02-19', 'Start przesuwania snu (plan Jet Lag) i odprawa online Finnair', 'Podróż', 'Do zrobienia'],
    ],
    Itinerary: [
      ['it1', 1, '2027-02-16', '05:15', 'Pobudka, kawa/herbata, domknięcie bagażu', 'Gdańsk', 'Transport', 'D750 + zapasowe baterie do kieszeni', false],
      ['it2', 1, '2027-02-16', '05:50', 'Wyjście z domu (Cztery Pory Roku), zejście na przystanek', 'Gdańsk', 'Transport', '', false],
      ['it3', 1, '2027-02-16', '06:00–07:15', 'Dojazd komunikacją miejską na Port lotniczy Gdańsk', 'Gdańsk', 'Transport', 'Z buforem na przesiadkę i zimowe opóźnienia', false],
      ['it4', 1, '2027-02-16', '07:15–07:30', 'Wejście do terminala, dokumenty/karta pokładowa', 'GDN', 'Transport', '', false],
      ['it5', 1, '2027-02-16', '07:30–08:15', 'Bufor na kolejkę do nadania bagażu (drop-off)', 'GDN', 'Transport', '08:15–08:45 jako twardy margines', false],
      ['it6', 1, '2027-02-16', '08:15–09:00', 'Security z zapasem na dłuższe kolejki', 'GDN', 'Transport', '', false],
      ['it7', 1, '2027-02-16', '09:00–09:10', 'Woda/WC, podejście pod gate', 'GDN', 'Transport', '', false],
      ['it8', 1, '2027-02-16', '09:10–09:40', 'Boarding i start GDN → HEL', 'GDN → HEL', 'Transport', '', false],
      ['it9', 1, '2027-02-16', '09:40–11:55', 'Lot do Helsinek (bez spania)', 'GDN → HEL', 'Transport', '', false],
      ['it10', 1, '2027-02-16', '11:55–13:30', 'Przesiadka w Helsinkach: rozprostowanie nóg, woda, lekki posiłek', 'Helsinki (HEL)', 'Transport', 'Zero kawy', false],
      ['it11', 1, '2027-02-16', '13:30–14:15', 'Boarding i start HEL → ICN', 'HEL → ICN', 'Transport', 'Zegar/telefon przestawiasz na KST, ale sen planujesz pod „polski zegar”', false],
      ['it12', 1, '2027-02-16', '15:00–20:00 (wg „polskiego zegara”)', 'Główny blok snu w samolocie (maska + zatyczki)', 'HEL → ICN', 'Nocleg', '', false],
      ['it13', 1, '2027-02-16', '20:00–23:30 (wg „polskiego zegara”)', 'Pobudka, posiłek pokładowy, nawodnienie, rozruszanie nóg', 'HEL → ICN', 'Jedzenie', '', false],
      ['it14', 1, '2027-02-16', '23:30–01:30 (wg „polskiego zegara”)', 'Krótka drzemka awaryjna (max 60–90 min)', 'HEL → ICN', 'Nocleg', '', false],
      ['it15', 1, '2027-02-16', '01:30–04:25 (wg „polskiego zegara”)', 'Wybudzenie, światło, lekki posiłek, przygotowanie do lądowania', 'HEL → ICN', 'Transport', '', false],
      ['it16', 2, '2027-02-17', '12:25', 'Przyziemienie na Incheon (ICN)', 'Incheon (ICN)', 'Transport', '', false],
      ['it17', 2, '2027-02-17', '12:25–13:35', 'Wyjście, kontrola graniczna, odbiór bagażu', 'Incheon (ICN)', 'Transport', '', false],
      ['it18', 2, '2027-02-17', '13:35–14:00', 'T-money / eSIM, zejście na peron AREX', 'Incheon (ICN)', 'Transport', '', false],
      ['it19', 2, '2027-02-17', '14:00–15:15', 'Przejazd AREX + metro w stronę Jongno', 'AREX / Jongno', 'Transport', '', false],
      ['it20', 2, '2027-02-17', '15:15–15:45', 'Glue Hotel (check-in / zostawienie bagażu)', 'Jongno', 'Nocleg', '', false],
      ['it21', 2, '2027-02-17', '15:45–16:15', 'Reset w pokoju, przepakowanie D750 (14mm + 50mm)', 'Jongno', 'Foto', '', false],
      ['it22', 2, '2027-02-17', '16:15–17:00', 'Pierwszy honbap (zupa/gulasz)', 'Jongno', 'Jedzenie', 'Bez alkoholu, bez ryb/owoców morza, mało smażenia', false],
      ['it23', 2, '2027-02-17', '17:00–18:30', 'Spacer wzdłuż Cheonggyecheon (koniec złotej godziny i blue hour)', 'Cheonggyecheon', 'Foto', '', false],
      ['it24', 2, '2027-02-17', '18:30–20:00', 'Myeong-dong na szybko (nocny street)', 'Myeong-dong', 'Foto', '', false],
      ['it25', 2, '2027-02-17', '20:00–21:00', 'Powrót do hotelu, ładowanie baterii', 'Jongno', 'Nocleg', '', false],
      ['it26', 2, '2027-02-17', '21:30–22:00', 'Sen', 'Jongno', 'Nocleg', '', false],
      ['it27', 3, '2027-02-18', '06:30–07:00', 'Pobudka', 'Jongno', 'Nocleg', '', false],
      ['it28', 3, '2027-02-18', '07:00–07:45', 'Śniadanie (kimbap lub convenience store)', 'Jongno', 'Jedzenie', '', false],
      ['it29', 3, '2027-02-18', '08:00–08:45', 'Rozgrzewka fotograficzna po okolicy Jongno', 'Jongno', 'Foto', '', false],
      ['it30', 3, '2027-02-18', '09:00–11:30', 'Gyeongbokgung', 'Jongno', 'Zwiedzanie', '14mm na bramy/dziedzińce, 70–300mm na detale dachów', false],
      ['it31', 3, '2027-02-18', '11:30–13:00', 'Bukchon Hanok', 'Jongno', 'Foto', '50mm + 70–300mm', false],
      ['it32', 3, '2027-02-18', '13:00–14:00', 'Obiad honbap (np. kalguksu lub samgyetang)', 'Jongno', 'Jedzenie', '', false],
      ['it33', 3, '2027-02-18', '14:00–15:30', 'Ciepły bufor w kawiarni/galerii', 'Jongno', 'Zwiedzanie', 'Ochrona D750 przed kondensacją', false],
      ['it34', 3, '2027-02-18', '15:30–16:45', 'Przejazd / wejście na Namsan', 'Namsan', 'Transport', '', false],
      ['it35', 3, '2027-02-18', '16:45–18:30', 'N Seoul Tower (złota godzina + blue hour)', 'Namsan', 'Foto', '', false],
      ['it36', 3, '2027-02-18', '18:30–19:30', 'Kolacja honbap', 'Namsan / Myeong-dong', 'Jedzenie', '', false],
      ['it37', 3, '2027-02-18', '19:30–21:30', 'Wieczorny spacer (50mm f/1.8)', 'Seul', 'Foto', '', false],
      ['it38', 3, '2027-02-18', '22:30', 'Sen', 'Jongno', 'Nocleg', '', false],
      ['it39', 4, '2027-02-19', '07:30–08:30', 'Pobudka, śniadanie', 'Jongno', 'Jedzenie', '', false],
      ['it40', 4, '2027-02-19', '09:00–11:30', 'Wnętrza / muzeum (odpoczynek od wiatru)', 'Seul', 'Zwiedzanie', '', false],
      ['it41', 4, '2027-02-19', '11:30–13:00', 'DDP (14mm f/2.8)', 'Dongdaemun', 'Foto', '', false],
      ['it42', 4, '2027-02-19', '13:00–14:00', 'Obiad honbap', 'Dongdaemun', 'Jedzenie', '', false],
      ['it43', 4, '2027-02-19', '14:30–16:30', 'Luźniejsze kadry / kawa', 'Seul', 'Foto', '', false],
      ['it44', 4, '2027-02-19', '16:30–18:00', 'Krótki odpoczynek w hotelu', 'Jongno', 'Nocleg', '', false],
      ['it45', 4, '2027-02-19', '18:00–19:30', 'Kolacja honbap', 'Jongno', 'Jedzenie', '', false],
      ['it46', 4, '2027-02-19', '19:30–21:30', 'Nocny finał (DDP lub Cheonggyecheon)', 'DDP / Cheonggyecheon', 'Foto', '', false],
      ['it47', 4, '2027-02-19', '22:00–23:30', 'Pakowanie, sprawdzenie kart', 'Jongno', 'Nocleg', '', false],
      ['it48', 5, '2027-02-20', '08:00–09:00', 'Pobudka, śniadanie', 'Jongno', 'Jedzenie', '', false],
      ['it49', 5, '2027-02-20', '09:00–10:30', 'Check-out w Glue Hotel + przechowalnia bagażu', 'Jongno', 'Nocleg', '', false],
      ['it50', 5, '2027-02-20', '10:30–13:30', 'Ostatni spacer bez plecaka', 'Jongno', 'Zwiedzanie', '', false],
      ['it51', 5, '2027-02-20', '13:30–14:30', 'Wczesna obiadokolacja honbap', 'Jongno', 'Jedzenie', '', false],
      ['it52', 5, '2027-02-20', '14:30–16:30', 'Odbiór bagażu, AREX na ICN', 'Jongno → ICN', 'Transport', '', false],
      ['it53', 5, '2027-02-20', '17:00–19:30', 'Check-in/drop-off, kontrola, spokojny posiłek na lotnisku', 'Incheon (ICN)', 'Transport', '', false],
      ['it54', 5, '2027-02-20', '19:30–22:20', 'Oczekiwanie przy gate’cie (trzymasz się na nogach do wejścia na pokład)', 'Incheon (ICN)', 'Transport', '', false],
      ['it55', 5, '2027-02-20', '22:20–23:00', 'Boarding i wylot ICN → GDN', 'Incheon (ICN)', 'Transport', 'Przylot 21.02 o 09:15', false],
    ],
    JetLag: [
      ['jl1', 'Przed wylotem', 'D-3 (3 dni przed)', '22:00–06:00 PL', 'Kładź się 1–1,5h wcześniej, budź wcześniej', 'Rano od razu 20 min jasnego światła; wieczorem ogranicz ekrany', false],
      ['jl2', 'Przed wylotem', 'D-2 (2 dni przed)', '21:00–05:00 PL', 'Przesuń sen i śniadanie o kolejną godzinę wcześniej', 'Zero kofeiny po 13:00 czasu polskiego', false],
      ['jl3', 'Przed wylotem', 'D-1 (1 dzień przed)', '20:30–04:30 PL', 'Wczesna pobudka, spakowanie bagażu i sprzętu foto', 'Przestaw zegarek w telefonie na strefę KST (+8h) tuż przed wejściem na pokład', false],
      ['jl4', 'W trakcie lotu', 'GDN → HEL', 'Popołudnie', 'Pozostań aktywny, pij dużo wody', 'Unikaj alkoholu i ciężkich posiłków przed głównym lotem', false],
      ['jl5', 'W trakcie lotu', 'HEL → ICN (1. połowa)', 'Noc KST', 'Śpij w samolocie od razu po starcie (opaska + zatyczki)', 'Celuj w sen w godzinach 22:00–05:00 czasu koreańskiego', false],
      ['jl6', 'W trakcie lotu', 'HEL → ICN (przed lądowaniem)', 'Rano/Południe KST', 'Odsłoń okno, zjedz śniadanie, włącz światło', 'Kawa/herbata tylko jeśli lądowanie jest rano/wczesnym popołudniem KST', false],
      ['jl7', 'Pierwsze dni w Seulu', 'Dzień 1 w Seulu', 'Do 21:30 KST', 'Wyjdź na zewnątrz na światło dzienne, unikaj drzemek >20 min', 'Kolacja ok. 19:00 KST, kofeina najpóźniej do 14:00 KST', false],
      ['jl8', 'Pierwsze dni w Seulu', 'Dzień 2 w Seulu', '07:00–09:00 KST', 'Poranny spacer foto w świetle słonecznym', 'Światło poranne najszybciej kotwiczy rytm dobowy (+8h)', false],
    ],
    Budget: [
      ['b1', 'Noclegi', 'Seul — hotel/guesthouse solo (5 nocy)', 1400, 0, 'PLN', '1 osoba, okolice Myeongdong / Euljiro / Jongno'],
      ['b2', 'Transport', 'Bilety lotnicze (GDN–HEL–ICN) i AREX z lotniska', 3200, 0, 'PLN', 'Do wpisania faktyczna cena biletu'],
      ['b3', 'Transport', 'Komunikacja miejska w Seulu (T-money: metro + autobusy)', 150, 0, 'PLN', 'Doładowania gotówką na miejscu'],
      ['b4', 'Jedzenie', 'Wyżywienie solo (honbap, kawiarnie, bez alkoholu/ryb)', 750, 0, 'PLN', 'Ok. 125–150 PLN/dzień'],
      ['b5', 'Formalności', 'Ubezpieczenie podróżne (1 osoba)', 180, 0, 'PLN', 'KL/NNW'],
      ['b6', 'Łączność', 'Karta eSIM (pakiet danych na wyjazd)', 60, 0, 'PLN', 'Naver Map + Papago'],
      ['b7', 'Atrakcje', 'Pałace, N Seoul Tower, muzea i rezerwa', 300, 0, 'PLN', 'Bilety wstępu'],
    ],
};

function setupSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  ensureLocationsSheet(ss);

  Object.keys(SHEETS).filter((name) => name !== 'Locations').forEach((name) => {
    let sheet = ss.getSheetByName(name);
    if (!sheet) {
      sheet = ss.insertSheet(name);
    } else {
      sheet.clearContents();
    }
    const headers = SHEETS[name];
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
    const rows = DEFAULT_SEED[name];
    if (rows && rows.length) {
      if (name === 'Timeline') {
        sheet.getRange(2, 2, rows.length, 1).setNumberFormat('@');
      }
      if (name === 'Itinerary') {
        sheet.getRange(2, 3, rows.length, 2).setNumberFormat('@');
      }
      sheet.getRange(2, 1, rows.length, headers.length).setValues(rows);
    }
    sheet.setFrozenRows(1);
  });
}
