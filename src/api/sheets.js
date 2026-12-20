const API_URL = import.meta.env.VITE_SHEET_API_URL?.trim() || '';
const STORAGE_KEY = 'trip_manager_data_v1';

export const INITIAL_DATA = {
  Packing: [
    { id: 'p1', name: 'Paszport (ważny min. 6 mies.)', category: 'Dokumenty', packed: false },
    { id: 'p2', name: 'Karta wielowalutowa (Revolut) + zapasowa karta', category: 'Dokumenty', packed: false },
    { id: 'p3', name: 'Potwierdzenia lotów i noclegów (PDF offline)', category: 'Dokumenty', packed: false },
    { id: 'p4', name: 'Potwierdzenie ubezpieczenia', category: 'Dokumenty', packed: false },
    { id: 'p5', name: 'Nikon D750 + obiektywy (50mm f/1.8, 14mm f/2.8, 70-300mm)', category: 'Elektronika', packed: false },
    { id: 'p6', name: 'Zapasowe baterie do aparatu + ładowarka (na mróz)', category: 'Elektronika', packed: false },
    { id: 'p7', name: 'Powerbank (obowiązkowo w bagażu podręcznym!)', category: 'Elektronika', packed: false },
    { id: 'p8', name: 'Adapter do gniazdek typu C/F', category: 'Elektronika', packed: false },
    { id: 'p9', name: 'Ładowarki i kable USB-C', category: 'Elektronika', packed: false },
    { id: 'p10', name: 'Karty SD + czytnik / backup', category: 'Elektronika', packed: false },
    { id: 'p11', name: 'Kurtka wiatroszczelna i ciepła (na Jeju mocno wieje)', category: 'Ubrania', packed: false },
    { id: 'p12', name: 'Bielizna termoaktywna', category: 'Ubrania', packed: false },
    { id: 'p13', name: 'Bluzy/polary (warstwa pośrednia)', category: 'Ubrania', packed: false },
    { id: 'p14', name: 'Ciepła czapka, szalik i rękawiczki (do ekranów dotykowych)', category: 'Ubrania', packed: false },
    { id: 'p15', name: 'Wygodne buty na długie spacery (odporne na wiatr/wilgoć)', category: 'Ubrania', packed: false },
    { id: 'p16', name: 'Krem ochronny do twarzy i rąk + pomadka (koreańska zima jest bardzo sucha)', category: 'Inne', packed: false },
    { id: 'p17', name: 'Leki stałe i podstawowa apteczka', category: 'Inne', packed: false },
  ],
  Timeline: [
    { id: 't1', date: '2026-12-31', task: 'Finalizacja rezerwacji lotów (Gdańsk–Incheon) i noclegów (Songdo / Seogwipo)', category: 'Logistyka', status: 'Do zrobienia' },
    { id: 't2', date: '2027-01-15', task: 'Wykupienie ubezpieczenia turystycznego (KL/NNW)', category: 'Formalności', status: 'Do zrobienia' },
    { id: 't3', date: '2027-01-15', task: 'Sprawdzenie limitów, doładowanie i testy karty Revolut', category: 'Finanse', status: 'Do zrobienia' },
    { id: 't4', date: '2027-02-01', task: 'Zakup i konfiguracja karty eSIM (internet w Korei)', category: 'Łączność', status: 'Do zrobienia' },
    { id: 't5', date: '2027-02-05', task: 'Instalacja aplikacji: Naver Map, Papago (tłumacz), KakaoT', category: 'Aplikacje', status: 'Do zrobienia' },
    { id: 't6', date: '2027-02-10', task: 'Sprawdzenie pogody i przetestowanie baterii/kart w Nikon D750', category: 'Sprzęt', status: 'Do zrobienia' },
    { id: 't7', date: '2027-02-12', task: 'Wypełnienie e-Arrival Card online (3 dni przed lotem)', category: 'Formalności', status: 'Do zrobienia' },
    { id: 't8', date: '2027-02-14', task: 'Odprawa online Finnair i spakowanie powerbanka do podręcznego (1 dzień przed lotem)', category: 'Podróż', status: 'Do zrobienia' },
  ],
  Budget: [
    { id: 'b1', category: 'Noclegi', item: 'Incheon / Songdo (4-5 nocy, śr. 150-350 PLN/noc)', estimated: 1200, actual: 0, currency: 'PLN', note: 'Do potwierdzenia standardu' },
    { id: 'b2', category: 'Noclegi', item: 'Jeju / Seogwipo (5-6 nocy, śr. 150-350 PLN/noc)', estimated: 1500, actual: 0, currency: 'PLN', note: 'Do potwierdzenia standardu' },
    { id: 'b3', category: 'Transport', item: 'Loty lokalne na/z Jeju + dojazd z lotniska (AREX/autobus)', estimated: 800, actual: 0, currency: 'PLN', note: 'Estymacja' },
    { id: 'b4', category: 'Transport', item: 'Komunikacja miejska (karta T-money / autobusy na Jeju)', estimated: 300, actual: 0, currency: 'PLN', note: 'Doładowania na miejscu' },
    { id: 'b5', category: 'Jedzenie', item: 'Wyżywienie na 11 dni (bez alkoholu, lokalne miejsca)', estimated: 1650, actual: 0, currency: 'PLN', note: 'Ok. 150 PLN/dzień' },
    { id: 'b6', category: 'Formalności', item: 'Ubezpieczenie podróżne', estimated: 250, actual: 0, currency: 'PLN', note: 'Estymacja' },
    { id: 'b7', category: 'Łączność', item: 'Karta eSIM (pakiet danych na 12 dni)', estimated: 80, actual: 0, currency: 'PLN', note: 'Estymacja' },
    { id: 'b8', category: 'Atrakcje', item: 'Bilety wstępu i rezerwa', estimated: 500, actual: 0, currency: 'PLN', note: 'Nieprzewidziane wydatki' },
  ],
  Locations: [
    { id: 'm1', name: 'Lotnisko Incheon (T1/T2)', ko: '인천국제공항', category: 'Transport', lat: 37.4602, lng: 126.4407, note: 'Przylot z Gdańska / start AREX' },
    { id: 'm2', name: 'Hotel Incheon / Songdo (do uzupełnienia)', ko: '송도 센트럴파크', category: 'Hotel', lat: 37.3925, lng: 126.6398, note: 'Okolice Songdo Central Park' },
    { id: 'm3', name: 'Lotnisko Jeju', ko: '제주국제공항', category: 'Transport', lat: 33.5104, lng: 126.4914, note: 'Lot lokalny na Jeju' },
    { id: 'm4', name: 'Hotel Jeju / Seogwipo (do uzupełnienia)', ko: '서귀포시', category: 'Hotel', lat: 33.2541, lng: 126.5601, note: 'Południe wyspy Jeju' },
    { id: 'm5', name: 'Dworzec Seul (AREX / KTX)', ko: '서울역', category: 'Transport', lat: 37.5547, lng: 126.9707, note: 'Główny węzeł kolejowy w Seulu' },
  ],
};

export const isRemoteEnabled = () => Boolean(API_URL);

function loadLocal() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore corrupted storage
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_DATA));
  return structuredClone(INITIAL_DATA);
}

function saveLocal(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function normalize(data) {
  return {
    Packing: (data.Packing || []).map((r) => ({
      ...r,
      id: String(r.id),
      packed: r.packed === true || r.packed === 'true' || r.packed === 'TRUE',
    })),
    Timeline: (data.Timeline || []).map((r) => ({
      ...r,
      id: String(r.id),
      date: String(r.date || '').slice(0, 10),
    })),
    Budget: (data.Budget || []).map((r) => ({
      ...r,
      id: String(r.id),
      estimated: Number(r.estimated) || 0,
      actual: Number(r.actual) || 0,
      currency: r.currency || 'PLN',
    })),
    Locations: (data.Locations || INITIAL_DATA.Locations).map((r) => ({
      ...r,
      id: String(r.id),
      lat: r.lat === '' || r.lat === null || r.lat === undefined ? null : Number(r.lat),
      lng: r.lng === '' || r.lng === null || r.lng === undefined ? null : Number(r.lng),
    })),
  };
}

export async function fetchAll() {
  if (!API_URL) return normalize(loadLocal());
  const res = await fetch(API_URL, { redirect: 'follow' });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  if (data.ok === false) throw new Error(data.error || 'Apps Script error');
  return normalize(data);
}

export async function mutateSheet(sheet, action, payload) {
  if (!API_URL) {
    const db = loadLocal();
    const list = db[sheet] || [];
    if (action === 'create') {
      const item = { ...payload.item, id: payload.item.id || crypto.randomUUID() };
      db[sheet] = [...list, item];
      saveLocal(db);
      return { ok: true, item };
    }
    if (action === 'update') {
      const targetId = String(payload.item.id);
      db[sheet] = list.map((r) => (String(r.id) === targetId ? { ...r, ...payload.item } : r));
      saveLocal(db);
      return { ok: true, item: payload.item };
    }
    if (action === 'delete') {
      const targetId = String(payload.id);
      db[sheet] = list.filter((r) => String(r.id) !== targetId);
      saveLocal(db);
      return { ok: true, id: targetId };
    }
    return { ok: false };
  }

  const res = await fetch(API_URL, {
    method: 'POST',
    redirect: 'follow',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ sheet, action, ...payload }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const json = await res.json();
  if (json.ok === false) throw new Error(json.error || 'Apps Script error');
  return json;
}
