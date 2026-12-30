const API_URL = import.meta.env.VITE_SHEET_API_URL?.trim() || '';
const STORAGE_KEY = 'trip_manager_data_v1';

export const INITIAL_DATA = {
  Packing: [
    { id: 'p1', name: 'Paszport (ważny min. 6 mies.)', category: 'Dokumenty', packed: false },
    { id: 'p2', name: 'Karta wielowalutowa (Revolut) + zapasowa karta + gotówka', category: 'Dokumenty', packed: false },
    { id: 'p3', name: 'Potwierdzenia lotów (GDN–HEL–ICN) i noclegu w Seulu (PDF offline)', category: 'Dokumenty', packed: false },
    { id: 'p4', name: 'Polisa ubezpieczenia turystycznego (KL/NNW)', category: 'Dokumenty', packed: false },
    { id: 'p5', name: 'Nikon D750 + obiektywy (50mm f/1.8, 14mm f/2.8, 70-300mm)', category: 'Elektronika', packed: false },
    { id: 'p6', name: 'Zapasowe baterie EN-EL15 do Nikona + ładowarka (trzymać w cieple)', category: 'Elektronika', packed: false },
    { id: 'p7', name: 'Karty SD + etui + czytnik / backup zdjęć', category: 'Elektronika', packed: false },
    { id: 'p8', name: 'Powerbank (obowiązkowo w bagażu podręcznym!)', category: 'Elektronika', packed: false },
    { id: 'p9', name: 'Ładowarki i kable USB-C + adapter C/F (w Korei jak w PL)', category: 'Elektronika', packed: false },
    { id: 'p10', name: 'Gruszka/ściereczka do optyki i pokrowiec przeciwdeszczowy', category: 'Elektronika', packed: false },
    { id: 'p11', name: 'Ciepła kurtka puchowa / wiatroszczelna (koniec lutego w Seulu ok. -3 do 6°C)', category: 'Ubrania', packed: false },
    { id: 'p12', name: 'Bielizna termoaktywna (góra + dół)', category: 'Ubrania', packed: false },
    { id: 'p13', name: 'Bluza/sweter wełniany lub polar (warstwa pośrednia)', category: 'Ubrania', packed: false },
    { id: 'p14', name: 'Ciepła czapka, komin/szalik i rękawiczki (wygodne do obsługi D750)', category: 'Ubrania', packed: false },
    { id: 'p15', name: 'Wygodne, ciepłe buty na długie spacery po mieście', category: 'Ubrania', packed: false },
    { id: 'p16', name: 'Krem ochronny do twarzy/rąk + pomadka (mroźne, suche powietrze)', category: 'Inne', packed: false },
    { id: 'p17', name: 'Leki stałe, podstawowa apteczka + ogrzewacze do rąk', category: 'Inne', packed: false },
  ],
  Timeline: [
    { id: 't1', date: '2027-01-10', task: 'Rezerwacja lotu solo (Gdańsk → Helsinki → Seul) i noclegu w centrum Seulu', category: 'Logistyka', status: 'Do zrobienia' },
    { id: 't2', date: '2027-01-20', task: 'Wykupienie ubezpieczenia turystycznego (KL/NNW) dla 1 osoby', category: 'Formalności', status: 'Do zrobienia' },
    { id: 't3', date: '2027-01-25', task: 'Testy i doładowanie karty Revolut + ustawienie limitów', category: 'Finanse', status: 'Do zrobienia' },
    { id: 't4', date: '2027-02-05', task: 'Zakup i konfiguracja eSIM (internet w Seulu)', category: 'Łączność', status: 'Do zrobienia' },
    { id: 't5', date: '2027-02-10', task: 'Instalacja i konfiguracja aplikacji: Naver Map, Papago, KakaoT, Subway Korea', category: 'Aplikacje', status: 'Do zrobienia' },
    { id: 't6', date: '2027-02-15', task: 'Przegląd Nikon D750, format kart SD i ładowanie wszystkich baterii', category: 'Sprzęt', status: 'Do zrobienia' },
    { id: 't7', date: '2027-02-18', task: 'Wypełnienie e-Arrival Card online (maks. 3 dni przed przylotem)', category: 'Formalności', status: 'Do zrobienia' },
    { id: 't8', date: '2027-02-19', task: 'Start przesuwania snu (plan Jet Lag) i odprawa online Finnair', category: 'Podróż', status: 'Do zrobienia' },
  ],
  Itinerary: [
    { id: 'it1', day: 1, date: '2027-02-20', time: '14:30', title: 'Przylot na Incheon (ICN) i przejazd AREX do Seulu', district: 'Incheon / Seoul Station', category: 'Transport', notes: 'Zakup i doładowanie karty T-money w CU/GS25 na lotnisku', done: false },
    { id: 'it2', day: 1, date: '2027-02-20', time: '17:00', title: 'Zameldowanie w hotelu i krótki spacer na światło dzienne', district: 'Myeongdong / Euljiro', category: 'Nocleg', notes: 'Nie kłaść się na drzemkę — wytrzymać do 21:30–22:00 KST', done: false },
    { id: 'it3', day: 1, date: '2027-02-20', time: '19:00', title: 'Kolacja solo (honbap): Kimbap / Bibimbap bez mięsa i ryb', district: 'Euljiro', category: 'Jedzenie', notes: 'Bez alkoholu, bez owoców morza — poprosić: 고기·해산물 빼주세요', done: false },
    { id: 'it4', day: 2, date: '2027-02-21', time: '07:30', title: 'Poranny spacer foto po Bukchon Hanok Village', district: 'Jongno-gu', category: 'Foto', notes: 'Nikon D750 + 50mm / 14mm przed tłumami, ciepłe rękawiczki', done: false },
    { id: 'it5', day: 2, date: '2027-02-21', time: '09:30', title: 'Zwiedzanie Pałacu Gyeongbokgung', district: 'Jongno-gu', category: 'Zwiedzanie', notes: 'Sprawdzić zmianę warty o 10:00, świetne kadry architektury', done: false },
    { id: 'it6', day: 2, date: '2027-02-21', time: '12:30', title: 'Obiad solo: Mandu / Kalguksu (opcja warzywna/drobiowa)', district: 'Insadong', category: 'Jedzenie', notes: 'Spokojne miejsce dla 1 osoby (honbap), bez ryb i owoców morza', done: false },
    { id: 'it7', day: 2, date: '2027-02-21', time: '16:45', title: 'Złota godzina i zachód z N Seoul Tower / Namsan', district: 'Namsan', category: 'Foto', notes: 'Nikon D750 + 70-300mm na panoramę Seulu o zmierzchu', done: false },
  ],
  JetLag: [
    { id: 'jl1', stage: 'Przed wylotem', dayLabel: 'D-3 (3 dni przed)', timeWindow: '22:00–06:00 PL', action: 'Kładź się 1–1,5h wcześniej, budź wcześniej', notes: 'Rano od razu 20 min jasnego światła; wieczorem ogranicz ekrany', done: false },
    { id: 'jl2', stage: 'Przed wylotem', dayLabel: 'D-2 (2 dni przed)', timeWindow: '21:00–05:00 PL', action: 'Przesuń sen i śniadanie o kolejną godzinę wcześniej', notes: 'Zero kofeiny po 13:00 czasu polskiego', done: false },
    { id: 'jl3', stage: 'Przed wylotem', dayLabel: 'D-1 (1 dzień przed)', timeWindow: '20:30–04:30 PL', action: 'Wczesna pobudka, spakowanie bagażu i sprzętu foto', notes: 'Przestaw zegarek w telefonie na strefę KST (+8h) tuż przed wejściem na pokład', done: false },
    { id: 'jl4', stage: 'W trakcie lotu', dayLabel: 'GDN → HEL', timeWindow: 'Popołudnie', action: 'Pozostań aktywny, pij dużo wody', notes: 'Unikaj alkoholu i ciężkich posiłków przed głównym lotem', done: false },
    { id: 'jl5', stage: 'W trakcie lotu', dayLabel: 'HEL → ICN (1. połowa)', timeWindow: 'Noc KST', action: 'Śpij w samolocie od razu po starcie (opaska + zatyczki)', notes: 'Celuj w sen w godzinach 22:00–05:00 czasu koreańskiego', done: false },
    { id: 'jl6', stage: 'W trakcie lotu', dayLabel: 'HEL → ICN (przed lądowaniem)', timeWindow: 'Rano/Południe KST', action: 'Odsłoń okno, zjedz śniadanie, włącz światło', notes: 'Kawa/herbata tylko jeśli lądowanie jest rano/wczesnym popołudniem KST', done: false },
    { id: 'jl7', stage: 'Pierwsze dni w Seulu', dayLabel: 'Dzień 1 w Seulu', timeWindow: 'Do 21:30 KST', action: 'Wyjdź na zewnątrz na światło dzienne, unikaj drzemek >20 min', notes: 'Kolacja ok. 19:00 KST, kofeina najpóźniej do 14:00 KST', done: false },
    { id: 'jl8', stage: 'Pierwsze dni w Seulu', dayLabel: 'Dzień 2 w Seulu', timeWindow: '07:00–09:00 KST', action: 'Poranny spacer foto w świetle słonecznym', notes: 'Światło poranne najszybciej kotwiczy rytm dobowy (+8h)', done: false },
  ],
  Budget: [
    { id: 'b1', category: 'Noclegi', item: 'Seul — hotel/guesthouse solo (5 nocy)', estimated: 1400, actual: 0, currency: 'PLN', note: '1 osoba, okolice Myeongdong / Euljiro / Jongno' },
    { id: 'b2', category: 'Transport', item: 'Bilety lotnicze (GDN–HEL–ICN) i AREX z lotniska', estimated: 3200, actual: 0, currency: 'PLN', note: 'Do wpisania faktyczna cena biletu' },
    { id: 'b3', category: 'Transport', item: 'Komunikacja miejska w Seulu (T-money: metro + autobusy)', estimated: 150, actual: 0, currency: 'PLN', note: 'Doładowania gotówką na miejscu' },
    { id: 'b4', category: 'Jedzenie', item: 'Wyżywienie solo (honbap, kawiarnie, bez alkoholu/ryb)', estimated: 750, actual: 0, currency: 'PLN', note: 'Ok. 125–150 PLN/dzień' },
    { id: 'b5', category: 'Formalności', item: 'Ubezpieczenie podróżne (1 osoba)', estimated: 180, actual: 0, currency: 'PLN', note: 'KL/NNW' },
    { id: 'b6', category: 'Łączność', item: 'Karta eSIM (pakiet danych na wyjazd)', estimated: 60, actual: 0, currency: 'PLN', note: 'Naver Map + Papago' },
    { id: 'b7', category: 'Atrakcje', item: 'Pałace, N Seoul Tower, muzea i rezerwa', estimated: 300, actual: 0, currency: 'PLN', note: 'Bilety wstępu' },
  ],
  Locations: [
    { id: 'm1', name: 'Lotnisko Incheon (T1/T2)', ko: '인천국제공항', category: 'Transport', lat: 37.4602, lng: 126.4407, note: 'Przylot z Helsinek (Finnair) / start AREX do Seulu' },
    { id: 'm2', name: 'Dworzec Seul (AREX / KTX)', ko: '서울역', category: 'Transport', lat: 37.5547, lng: 126.9707, note: 'Główny węzeł kolejowy i przesiadka z AREX' },
    { id: 'm3', name: 'Nocleg Seul (Myeongdong / Euljiro)', ko: '을지로입구역', category: 'Hotel', lat: 37.5660, lng: 126.9826, note: 'Baza wypadowa w centrum Seulu (do uzupełnienia)' },
    { id: 'm4', name: 'Pałac Gyeongbokgung', ko: '경복궁', category: 'Atrakcja', lat: 37.5796, lng: 126.9770, note: 'Świetne światło poranne, foto architektury' },
    { id: 'm5', name: 'Bukchon Hanok Village', ko: '북촌한옥마을', category: 'Atrakcja', lat: 37.5826, lng: 126.9830, note: 'Wąskie uliczki hanok — najlepiej o świcie' },
    { id: 'm6', name: 'Seongsu-dong', ko: '성수동', category: 'Jedzenie', lat: 37.5445, lng: 127.0560, note: 'Kawiarnie, street photo i lokalne miejsca solo' },
  ],
};

export const isRemoteEnabled = () => Boolean(API_URL);

function toBool(val) {
  return val === true || val === 'true' || val === 'TRUE';
}

function loadLocal() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return { ...structuredClone(INITIAL_DATA), ...parsed };
    }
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
      packed: toBool(r.packed),
    })),
    Timeline: (data.Timeline || []).map((r) => ({
      ...r,
      id: String(r.id),
      date: String(r.date || '').slice(0, 10),
    })),
    Itinerary: (data.Itinerary || []).map((r) => ({
      ...r,
      id: String(r.id),
      day: Number(r.day) || 1,
      date: String(r.date || '').slice(0, 10),
      time: String(r.time || ''),
      district: String(r.district || ''),
      category: String(r.category || 'Zwiedzanie'),
      notes: String(r.notes || ''),
      done: toBool(r.done),
    })),
    JetLag: (data.JetLag || []).map((r) => ({
      ...r,
      id: String(r.id),
      stage: String(r.stage || 'Przed wylotem'),
      dayLabel: String(r.dayLabel || ''),
      timeWindow: String(r.timeWindow || ''),
      action: String(r.action || ''),
      notes: String(r.notes || ''),
      done: toBool(r.done),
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
