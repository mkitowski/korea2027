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
    // Dzień 1 — 16.02.2027 — Wyjazd z buforem i „polski zegar” w locie
    { id: 'it1', day: 1, date: '2027-02-16', time: '05:15', title: 'Pobudka, kawa/herbata, domknięcie bagażu', district: 'Gdańsk', category: 'Transport', notes: 'D750 + zapasowe baterie do kieszeni', done: false },
    { id: 'it2', day: 1, date: '2027-02-16', time: '05:50', title: 'Wyjście z domu (Cztery Pory Roku), zejście na przystanek', district: 'Gdańsk', category: 'Transport', notes: '', done: false },
    { id: 'it3', day: 1, date: '2027-02-16', time: '06:00–07:15', title: 'Dojazd komunikacją miejską na Port lotniczy Gdańsk', district: 'Gdańsk', category: 'Transport', notes: 'Z buforem na przesiadkę i zimowe opóźnienia', done: false },
    { id: 'it4', day: 1, date: '2027-02-16', time: '07:15–07:30', title: 'Wejście do terminala, dokumenty/karta pokładowa', district: 'GDN', category: 'Transport', notes: '', done: false },
    { id: 'it5', day: 1, date: '2027-02-16', time: '07:30–08:15', title: 'Bufor na kolejkę do nadania bagażu (drop-off)', district: 'GDN', category: 'Transport', notes: '08:15–08:45 jako twardy margines', done: false },
    { id: 'it6', day: 1, date: '2027-02-16', time: '08:15–09:00', title: 'Security z zapasem na dłuższe kolejki', district: 'GDN', category: 'Transport', notes: '', done: false },
    { id: 'it7', day: 1, date: '2027-02-16', time: '09:00–09:10', title: 'Woda/WC, podejście pod gate', district: 'GDN', category: 'Transport', notes: '', done: false },
    { id: 'it8', day: 1, date: '2027-02-16', time: '09:10–09:40', title: 'Boarding i start GDN → HEL', district: 'GDN → HEL', category: 'Transport', notes: '', done: false },
    { id: 'it9', day: 1, date: '2027-02-16', time: '09:40–11:55', title: 'Lot do Helsinek (bez spania)', district: 'GDN → HEL', category: 'Transport', notes: '', done: false },
    { id: 'it10', day: 1, date: '2027-02-16', time: '11:55–13:30', title: 'Przesiadka w Helsinkach: rozprostowanie nóg, woda, lekki posiłek', district: 'Helsinki (HEL)', category: 'Transport', notes: 'Zero kawy', done: false },
    { id: 'it11', day: 1, date: '2027-02-16', time: '13:30–14:15', title: 'Boarding i start HEL → ICN', district: 'HEL → ICN', category: 'Transport', notes: 'Zegar/telefon przestawiasz na KST, ale sen planujesz pod „polski zegar”', done: false },
    { id: 'it12', day: 1, date: '2027-02-16', time: '15:00–20:00 (wg „polskiego zegara”)', title: 'Główny blok snu w samolocie (maska + zatyczki)', district: 'HEL → ICN', category: 'Nocleg', notes: '', done: false },
    { id: 'it13', day: 1, date: '2027-02-16', time: '20:00–23:30 (wg „polskiego zegara”)', title: 'Pobudka, posiłek pokładowy, nawodnienie, rozruszanie nóg', district: 'HEL → ICN', category: 'Jedzenie', notes: '', done: false },
    { id: 'it14', day: 1, date: '2027-02-16', time: '23:30–01:30 (wg „polskiego zegara”)', title: 'Krótka drzemka awaryjna (max 60–90 min)', district: 'HEL → ICN', category: 'Nocleg', notes: '', done: false },
    { id: 'it15', day: 1, date: '2027-02-16', time: '01:30–04:25 (wg „polskiego zegara”)', title: 'Wybudzenie, światło, lekki posiłek, przygotowanie do lądowania', district: 'HEL → ICN', category: 'Transport', notes: '', done: false },

    // Dzień 2 — 17.02.2027 — Przylot i rozruch w Jongno (czas lokalny)
    { id: 'it16', day: 2, date: '2027-02-17', time: '12:25', title: 'Przyziemienie na Incheon (ICN)', district: 'Incheon (ICN)', category: 'Transport', notes: '', done: false },
    { id: 'it17', day: 2, date: '2027-02-17', time: '12:25–13:35', title: 'Wyjście, kontrola graniczna, odbiór bagażu', district: 'Incheon (ICN)', category: 'Transport', notes: '', done: false },
    { id: 'it18', day: 2, date: '2027-02-17', time: '13:35–14:00', title: 'T-money / eSIM, zejście na peron AREX', district: 'Incheon (ICN)', category: 'Transport', notes: '', done: false },
    { id: 'it19', day: 2, date: '2027-02-17', time: '14:00–15:15', title: 'Przejazd AREX + metro w stronę Jongno', district: 'AREX / Jongno', category: 'Transport', notes: '', done: false },
    { id: 'it20', day: 2, date: '2027-02-17', time: '15:15–15:45', title: 'Glue Hotel (check-in / zostawienie bagażu)', district: 'Jongno', category: 'Nocleg', notes: '', done: false },
    { id: 'it21', day: 2, date: '2027-02-17', time: '15:45–16:15', title: 'Reset w pokoju, przepakowanie D750 (14mm + 50mm)', district: 'Jongno', category: 'Foto', notes: '', done: false },
    { id: 'it22', day: 2, date: '2027-02-17', time: '16:15–17:00', title: 'Pierwszy honbap (zupa/gulasz)', district: 'Jongno', category: 'Jedzenie', notes: 'Bez alkoholu, bez ryb/owoców morza, mało smażenia', done: false },
    { id: 'it23', day: 2, date: '2027-02-17', time: '17:00–18:30', title: 'Spacer wzdłuż Cheonggyecheon (koniec złotej godziny i blue hour)', district: 'Cheonggyecheon', category: 'Foto', notes: '', done: false },
    { id: 'it24', day: 2, date: '2027-02-17', time: '18:30–20:00', title: 'Myeong-dong na szybko (nocny street)', district: 'Myeong-dong', category: 'Foto', notes: '', done: false },
    { id: 'it25', day: 2, date: '2027-02-17', time: '20:00–21:00', title: 'Powrót do hotelu, ładowanie baterii', district: 'Jongno', category: 'Nocleg', notes: '', done: false },
    { id: 'it26', day: 2, date: '2027-02-17', time: '21:30–22:00', title: 'Sen', district: 'Jongno', category: 'Nocleg', notes: '', done: false },

    // Dzień 3 — 18.02.2027 — Klasyczny Seul i Namsan (czas lokalny)
    { id: 'it27', day: 3, date: '2027-02-18', time: '06:30–07:00', title: 'Pobudka', district: 'Jongno', category: 'Nocleg', notes: '', done: false },
    { id: 'it28', day: 3, date: '2027-02-18', time: '07:00–07:45', title: 'Śniadanie (kimbap lub convenience store)', district: 'Jongno', category: 'Jedzenie', notes: '', done: false },
    { id: 'it29', day: 3, date: '2027-02-18', time: '08:00–08:45', title: 'Rozgrzewka fotograficzna po okolicy Jongno', district: 'Jongno', category: 'Foto', notes: '', done: false },
    { id: 'it30', day: 3, date: '2027-02-18', time: '09:00–11:30', title: 'Gyeongbokgung', district: 'Jongno', category: 'Zwiedzanie', notes: '14mm na bramy/dziedzińce, 70–300mm na detale dachów', done: false },
    { id: 'it31', day: 3, date: '2027-02-18', time: '11:30–13:00', title: 'Bukchon Hanok', district: 'Jongno', category: 'Foto', notes: '50mm + 70–300mm', done: false },
    { id: 'it32', day: 3, date: '2027-02-18', time: '13:00–14:00', title: 'Obiad honbap (np. kalguksu lub samgyetang)', district: 'Jongno', category: 'Jedzenie', notes: '', done: false },
    { id: 'it33', day: 3, date: '2027-02-18', time: '14:00–15:30', title: 'Ciepły bufor w kawiarni/galerii', district: 'Jongno', category: 'Zwiedzanie', notes: 'Ochrona D750 przed kondensacją', done: false },
    { id: 'it34', day: 3, date: '2027-02-18', time: '15:30–16:45', title: 'Przejazd / wejście na Namsan', district: 'Namsan', category: 'Transport', notes: '', done: false },
    { id: 'it35', day: 3, date: '2027-02-18', time: '16:45–18:30', title: 'N Seoul Tower (złota godzina + blue hour)', district: 'Namsan', category: 'Foto', notes: '', done: false },
    { id: 'it36', day: 3, date: '2027-02-18', time: '18:30–19:30', title: 'Kolacja honbap', district: 'Namsan / Myeong-dong', category: 'Jedzenie', notes: '', done: false },
    { id: 'it37', day: 3, date: '2027-02-18', time: '19:30–21:30', title: 'Wieczorny spacer (50mm f/1.8)', district: 'Seul', category: 'Foto', notes: '', done: false },
    { id: 'it38', day: 3, date: '2027-02-18', time: '22:30', title: 'Sen', district: 'Jongno', category: 'Nocleg', notes: '', done: false },

    // Dzień 4 — 19.02.2027 — DDP i nocny finał (czas lokalny)
    { id: 'it39', day: 4, date: '2027-02-19', time: '07:30–08:30', title: 'Pobudka, śniadanie', district: 'Jongno', category: 'Jedzenie', notes: '', done: false },
    { id: 'it40', day: 4, date: '2027-02-19', time: '09:00–11:30', title: 'Wnętrza / muzeum (odpoczynek od wiatru)', district: 'Seul', category: 'Zwiedzanie', notes: '', done: false },
    { id: 'it41', day: 4, date: '2027-02-19', time: '11:30–13:00', title: 'DDP (14mm f/2.8)', district: 'Dongdaemun', category: 'Foto', notes: '', done: false },
    { id: 'it42', day: 4, date: '2027-02-19', time: '13:00–14:00', title: 'Obiad honbap', district: 'Dongdaemun', category: 'Jedzenie', notes: '', done: false },
    { id: 'it43', day: 4, date: '2027-02-19', time: '14:30–16:30', title: 'Luźniejsze kadry / kawa', district: 'Seul', category: 'Foto', notes: '', done: false },
    { id: 'it44', day: 4, date: '2027-02-19', time: '16:30–18:00', title: 'Krótki odpoczynek w hotelu', district: 'Jongno', category: 'Nocleg', notes: '', done: false },
    { id: 'it45', day: 4, date: '2027-02-19', time: '18:00–19:30', title: 'Kolacja honbap', district: 'Jongno', category: 'Jedzenie', notes: '', done: false },
    { id: 'it46', day: 4, date: '2027-02-19', time: '19:30–21:30', title: 'Nocny finał (DDP lub Cheonggyecheon)', district: 'DDP / Cheonggyecheon', category: 'Foto', notes: '', done: false },
    { id: 'it47', day: 4, date: '2027-02-19', time: '22:00–23:30', title: 'Pakowanie, sprawdzenie kart', district: 'Jongno', category: 'Nocleg', notes: '', done: false },

    // Dzień 5 — 20.02.2027 — Check-out i wylot (czas lokalny)
    { id: 'it48', day: 5, date: '2027-02-20', time: '08:00–09:00', title: 'Pobudka, śniadanie', district: 'Jongno', category: 'Jedzenie', notes: '', done: false },
    { id: 'it49', day: 5, date: '2027-02-20', time: '09:00–10:30', title: 'Check-out w Glue Hotel + przechowalnia bagażu', district: 'Jongno', category: 'Nocleg', notes: '', done: false },
    { id: 'it50', day: 5, date: '2027-02-20', time: '10:30–13:30', title: 'Ostatni spacer bez plecaka', district: 'Jongno', category: 'Zwiedzanie', notes: '', done: false },
    { id: 'it51', day: 5, date: '2027-02-20', time: '13:30–14:30', title: 'Wczesna obiadokolacja honbap', district: 'Jongno', category: 'Jedzenie', notes: '', done: false },
    { id: 'it52', day: 5, date: '2027-02-20', time: '14:30–16:30', title: 'Odbiór bagażu, AREX na ICN', district: 'Jongno → ICN', category: 'Transport', notes: '', done: false },
    { id: 'it53', day: 5, date: '2027-02-20', time: '17:00–19:30', title: 'Check-in/drop-off, kontrola, spokojny posiłek na lotnisku', district: 'Incheon (ICN)', category: 'Transport', notes: '', done: false },
    { id: 'it54', day: 5, date: '2027-02-20', time: '19:30–22:20', title: 'Oczekiwanie przy gate’cie (trzymasz się na nogach do wejścia na pokład)', district: 'Incheon (ICN)', category: 'Transport', notes: '', done: false },
    { id: 'it55', day: 5, date: '2027-02-20', time: '22:20–23:00', title: 'Boarding i wylot ICN → GDN', district: 'ICN → GDN', category: 'Transport', notes: 'Przylot 21.02 o 09:15', done: false },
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
    Itinerary: (data.Itinerary?.length ? data.Itinerary : INITIAL_DATA.Itinerary).map((r) => ({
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
    JetLag: (data.JetLag?.length ? data.JetLag : INITIAL_DATA.JetLag).map((r) => ({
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
