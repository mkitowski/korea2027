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

function ensureLocationsSheet(ss) {
  let sheet = ss.getSheetByName('Locations');
  if (sheet) return sheet;

  sheet = ss.insertSheet('Locations');
  const headers = SHEETS.Locations;
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
  sheet.getRange(2, 1, DEFAULT_LOCATIONS.length, headers.length).setValues(DEFAULT_LOCATIONS);
  sheet.setFrozenRows(1);
  return sheet;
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

function setupSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  ensureLocationsSheet(ss);

  const seed = {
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
      ['it1', 1, '2027-02-20', '14:30', 'Przylot na Incheon (ICN) i przejazd AREX do Seulu', 'Incheon / Seoul Station', 'Transport', 'Zakup i doładowanie karty T-money w CU/GS25 na lotnisku', false],
      ['it2', 1, '2027-02-20', '17:00', 'Zameldowanie w hotelu i krótki spacer na światło dzienne', 'Myeongdong / Euljiro', 'Nocleg', 'Nie kłaść się na drzemkę — wytrzymać do 21:30–22:00 KST', false],
      ['it3', 1, '2027-02-20', '19:00', 'Kolacja solo (honbap): Kimbap / Bibimbap bez mięsa i ryb', 'Euljiro', 'Jedzenie', 'Bez alkoholu, bez owoców morza — poprosić: 고기·해산물 빼주세요', false],
      ['it4', 2, '2027-02-21', '07:30', 'Poranny spacer foto po Bukchon Hanok Village', 'Jongno-gu', 'Foto', 'Nikon D750 + 50mm / 14mm przed tłumami, ciepłe rękawiczki', false],
      ['it5', 2, '2027-02-21', '09:30', 'Zwiedzanie Pałacu Gyeongbokgung', 'Jongno-gu', 'Zwiedzanie', 'Sprawdzić zmianę warty o 10:00, świetne kadry architektury', false],
      ['it6', 2, '2027-02-21', '12:30', 'Obiad solo: Mandu / Kalguksu (opcja warzywna/drobiowa)', 'Insadong', 'Jedzenie', 'Spokojne miejsce dla 1 osoby (honbap), bez ryb i owoców morza', false],
      ['it7', 2, '2027-02-21', '16:45', 'Złota godzina i zachód z N Seoul Tower / Namsan', 'Namsan', 'Foto', 'Nikon D750 + 70-300mm na panoramę Seulu o zmierzchu', false],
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

  Object.keys(SHEETS).filter((name) => name !== 'Locations').forEach((name) => {
    let sheet = ss.getSheetByName(name);
    if (!sheet) {
      sheet = ss.insertSheet(name);
    } else {
      sheet.clearContents();
    }
    const headers = SHEETS[name];
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
    const rows = seed[name];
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
