const SHEETS = {
  Packing: ['id', 'name', 'category', 'packed'],
  Timeline: ['id', 'date', 'task', 'category', 'status'],
  Budget: ['id', 'category', 'item', 'estimated', 'actual', 'currency', 'note'],
  Locations: ['id', 'name', 'ko', 'category', 'lat', 'lng', 'note'],
};

const DEFAULT_LOCATIONS = [
  ['m1', 'Lotnisko Incheon (T1/T2)', '인천국제공항', 'Transport', 37.4602, 126.4407, 'Przylot z Gdańska / start AREX'],
  ['m2', 'Hotel Incheon / Songdo (do uzupełnienia)', '송도 센트럴파크', 'Hotel', 37.3925, 126.6398, 'Okolice Songdo Central Park'],
  ['m3', 'Lotnisko Jeju', '제주국제공항', 'Transport', 33.5104, 126.4914, 'Lot lokalny na Jeju'],
  ['m4', 'Hotel Jeju / Seogwipo (do uzupełnienia)', '서귀포시', 'Hotel', 33.2541, 126.5601, 'Południe wyspy Jeju'],
  ['m5', 'Dworzec Seul (AREX / KTX)', '서울역', 'Transport', 37.5547, 126.9707, 'Główny węzeł kolejowy w Seulu'],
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
        val = Utilities.formatDate(val, tz, 'yyyy-MM-dd');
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
      ['p2', 'Karta wielowalutowa (Revolut) + zapasowa karta', 'Dokumenty', false],
      ['p3', 'Potwierdzenia lotów i noclegów (PDF offline)', 'Dokumenty', false],
      ['p4', 'Potwierdzenie ubezpieczenia', 'Dokumenty', false],
      ['p5', 'Nikon D750 + obiektywy (50mm f/1.8, 14mm f/2.8, 70-300mm)', 'Elektronika', false],
      ['p6', 'Zapasowe baterie do aparatu + ładowarka (na mróz)', 'Elektronika', false],
      ['p7', 'Powerbank (obowiązkowo w bagażu podręcznym!)', 'Elektronika', false],
      ['p8', 'Adapter do gniazdek typu C/F', 'Elektronika', false],
      ['p9', 'Ładowarki i kable USB-C', 'Elektronika', false],
      ['p10', 'Karty SD + czytnik / backup', 'Elektronika', false],
      ['p11', 'Kurtka wiatroszczelna i ciepła (na Jeju mocno wieje)', 'Ubrania', false],
      ['p12', 'Bielizna termoaktywna', 'Ubrania', false],
      ['p13', 'Bluzy/polary (warstwa pośrednia)', 'Ubrania', false],
      ['p14', 'Ciepła czapka, szalik i rękawiczki (do ekranów dotykowych)', 'Ubrania', false],
      ['p15', 'Wygodne buty na długie spacery (odporne na wiatr/wilgoć)', 'Ubrania', false],
      ['p16', 'Krem ochronny do twarzy i rąk + pomadka (koreańska zima jest bardzo sucha)', 'Inne', false],
      ['p17', 'Leki stałe i podstawowa apteczka', 'Inne', false],
    ],
    Timeline: [
      ['t1', '2026-12-31', 'Finalizacja rezerwacji lotów (Gdańsk–Incheon) i noclegów (Songdo / Seogwipo)', 'Logistyka', 'Do zrobienia'],
      ['t2', '2027-01-15', 'Wykupienie ubezpieczenia turystycznego (KL/NNW)', 'Formalności', 'Do zrobienia'],
      ['t3', '2027-01-15', 'Sprawdzenie limitów, doładowanie i testy karty Revolut', 'Finanse', 'Do zrobienia'],
      ['t4', '2027-02-01', 'Zakup i konfiguracja karty eSIM (internet w Korei)', 'Łączność', 'Do zrobienia'],
      ['t5', '2027-02-05', 'Instalacja aplikacji: Naver Map, Papago (tłumacz), KakaoT', 'Aplikacje', 'Do zrobienia'],
      ['t6', '2027-02-10', 'Sprawdzenie pogody i przetestowanie baterii/kart w Nikon D750', 'Sprzęt', 'Do zrobienia'],
      ['t7', '2027-02-12', 'Wypełnienie e-Arrival Card online (3 dni przed lotem)', 'Formalności', 'Do zrobienia'],
      ['t8', '2027-02-14', 'Odprawa online Finnair i spakowanie powerbanka do podręcznego (1 dzień przed lotem)', 'Podróż', 'Do zrobienia'],
    ],
    Budget: [
      ['b1', 'Noclegi', 'Incheon / Songdo (4-5 nocy, śr. 150-350 PLN/noc)', 1200, 0, 'PLN', 'Do potwierdzenia standardu'],
      ['b2', 'Noclegi', 'Jeju / Seogwipo (5-6 nocy, śr. 150-350 PLN/noc)', 1500, 0, 'PLN', 'Do potwierdzenia standardu'],
      ['b3', 'Transport', 'Loty lokalne na/z Jeju + dojazd z lotniska (AREX/autobus)', 800, 0, 'PLN', 'Estymacja'],
      ['b4', 'Transport', 'Komunikacja miejska (karta T-money / autobusy na Jeju)', 300, 0, 'PLN', 'Doładowania na miejscu'],
      ['b5', 'Jedzenie', 'Wyżywienie na 11 dni (bez alkoholu, lokalne miejsca)', 1650, 0, 'PLN', 'Ok. 150 PLN/dzień'],
      ['b6', 'Formalności', 'Ubezpieczenie podróżne', 250, 0, 'PLN', 'Estymacja'],
      ['b7', 'Łączność', 'Karta eSIM (pakiet danych na 12 dni)', 80, 0, 'PLN', 'Estymacja'],
      ['b8', 'Atrakcje', 'Bilety wstępu i rezerwa', 500, 0, 'PLN', 'Nieprzewidziane wydatki'],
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
      sheet.getRange(2, 1, rows.length, headers.length).setValues(rows);
    }
    sheet.setFrozenRows(1);
  });
}
