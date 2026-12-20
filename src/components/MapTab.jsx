import { useEffect, useRef, useState } from 'react';
import { Compass, ExternalLink, Hotel, LocateFixed, MapPin, Navigation, Plus, Trash2 } from 'lucide-react';

const PLACES_STORAGE_KEY = 'korea_map_places_v1';

const DEFAULT_PLACES = [
  {
    id: 'm1',
    name: 'Lotnisko Incheon (T1/T2)',
    ko: '인천국제공항',
    category: 'Transport',
    lat: 37.4602,
    lng: 126.4407,
    note: 'Przylot z Gdańska / start AREX',
  },
  {
    id: 'm2',
    name: 'Hotel Incheon / Songdo (do uzupełnienia)',
    ko: '송도 센트럴파크',
    category: 'Hotel',
    lat: 37.3925,
    lng: 126.6398,
    note: 'Okolice Songdo Central Park',
  },
  {
    id: 'm3',
    name: 'Lotnisko Jeju',
    ko: '제주국제공항',
    category: 'Transport',
    lat: 33.5104,
    lng: 126.4914,
    note: 'Lot lokalny na Jeju',
  },
  {
    id: 'm4',
    name: 'Hotel Jeju / Seogwipo (do uzupełnienia)',
    ko: '서귀포시',
    category: 'Hotel',
    lat: 33.2541,
    lng: 126.5601,
    note: 'Południe wyspy Jeju',
  },
  {
    id: 'm5',
    name: 'Dworzec Seul (AREX / KTX)',
    ko: '서울역',
    category: 'Transport',
    lat: 37.5547,
    lng: 126.9707,
    note: 'Główny węzeł kolejowy w Seulu',
  },
];

const CATEGORIES = ['Hotel', 'Transport', 'Atrakcja', 'Jedzenie'];

function loadPlaces() {
  try {
    const raw = localStorage.getItem(PLACES_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore corrupted storage
  }
  return DEFAULT_PLACES;
}

function savePlaces(places) {
  try {
    localStorage.setItem(PLACES_STORAGE_KEY, JSON.stringify(places));
  } catch {
    // ignore storage quota errors
  }
}

function haversineKm(lat1, lng1, lat2, lng2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function formatDistance(km) {
  if (km < 1) return `${Math.round(km * 1000)} m`;
  return `${km.toFixed(1)} km`;
}

function buildOsmEmbedUrl(lat, lng) {
  const delta = 0.015;
  const bbox = `${(lng - delta).toFixed(5)},${(lat - delta).toFixed(5)},${(lng + delta).toFixed(5)},${(lat + delta).toFixed(5)}`;
  return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat},${lng}`;
}

function buildNaverUrl(place, userPos) {
  const query = encodeURIComponent(place.ko || place.name);
  if (userPos && place.lat && place.lng) {
    return `https://map.naver.com/p/directions/${userPos.lng},${userPos.lat},Moja%20lokalizacja,,/${place.lng},${place.lat},${query},,/-/transit`;
  }
  return `https://map.naver.com/p/search/${query}`;
}

function buildKakaoUrl(place, userPos) {
  const label = encodeURIComponent(place.ko || place.name);
  if (place.lat && place.lng) {
    if (userPos) {
      return `https://map.kakao.com/link/to/${label},${place.lat},${place.lng}`;
    }
    return `https://map.kakao.com/link/map/${label},${place.lat},${place.lng}`;
  }
  return `https://map.kakao.com/?q=${label}`;
}

export default function MapTab() {
  const [places, setPlaces] = useState(loadPlaces);
  const [selectedId, setSelectedId] = useState(() => loadPlaces()[0]?.id || null);
  const [userPos, setUserPos] = useState(null);
  const [geoStatus, setGeoStatus] = useState('idle');
  const [geoError, setGeoError] = useState('');
  const mapRef = useRef(null);
  const [form, setForm] = useState({
    name: '',
    ko: '',
    category: 'Hotel',
    lat: '',
    lng: '',
    note: '',
  });

  useEffect(() => {
    savePlaces(places);
  }, [places]);

  const requestLocation = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGeoStatus('error');
      setGeoError('Twoja przeglądarka nie obsługuje geolokalizacji GPS.');
      return;
    }
    setGeoStatus('loading');
    setGeoError('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserPos({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: Math.round(pos.coords.accuracy),
        });
        setGeoStatus('ready');
      },
      (err) => {
        setGeoStatus('error');
        setGeoError(
          err.code === 1
            ? 'Brak zgody na lokalizację. Włącz dostęp do GPS w przeglądarce.'
            : 'Nie udało się pobrać aktualnej pozycji GPS.'
        );
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleAdd = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const parsedLat = Number(form.lat);
    const parsedLng = Number(form.lng);
    const newPlace = {
      id: crypto.randomUUID(),
      name: form.name.trim(),
      ko: form.ko.trim(),
      category: form.category,
      lat: form.lat !== '' && !Number.isNaN(parsedLat) ? parsedLat : null,
      lng: form.lng !== '' && !Number.isNaN(parsedLng) ? parsedLng : null,
      note: form.note.trim(),
    };
    setPlaces((prev) => [...prev, newPlace]);
    setSelectedId(newPlace.id);
    setForm({ name: '', ko: '', category: 'Hotel', lat: '', lng: '', note: '' });
  };

  const handleDelete = (id) => {
    setPlaces((prev) => {
      const next = prev.filter((p) => p.id !== id);
      if (selectedId === id) {
        setSelectedId(next[0]?.id || null);
      }
      return next;
    });
  };

  const selectedPlace = places.find((p) => p.id === selectedId) || places[0] || null;
  const mapTarget =
    selectedId === '__gps__' && userPos
      ? { name: 'Moja lokalizacja', lat: userPos.lat, lng: userPos.lng }
      : selectedPlace;

  const selectPlace = (id, scrollToMap = false) => {
    setSelectedId(id);
    if (scrollToMap) {
      requestAnimationFrame(() => {
        mapRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Pasek lokalizacji GPS */}
      <section className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs sm:p-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          <div className="flex items-start gap-2.5">
            <Compass className="mt-0.5 h-5 w-5 shrink-0 text-[#0047A0]" />
            <div className="min-w-0">
              <h2 className="text-base font-bold text-slate-900">Mapa i lokalizacja · 지도</h2>
              <p className="text-xs text-slate-500">
                {userPos
                  ? `GPS aktywny: ${userPos.lat.toFixed(4)}, ${userPos.lng.toFixed(4)} (±${userPos.accuracy} m)`
                  : 'Pobierz swoją pozycję GPS, aby zobaczyć dystans i otwierać trasy w Naver Map / KakaoMap.'}
              </p>
              {geoError && <p className="mt-1 text-xs text-rose-600">{geoError}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
            {userPos && (
              <button
                type="button"
                onClick={() => selectPlace('__gps__', true)}
                className={`min-h-[44px] rounded-lg border px-3 py-2 text-xs font-medium transition sm:min-h-0 ${
                  selectedId === '__gps__'
                    ? 'border-[#0047A0] bg-[#0047A0]/10 text-[#0047A0]'
                    : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                Pokaż mnie na mapie
              </button>
            )}
            <button
              type="button"
              onClick={requestLocation}
              disabled={geoStatus === 'loading'}
              className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg bg-[#0047A0] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#003880] disabled:opacity-50 sm:min-h-0 ${userPos ? '' : 'col-span-2'}`}
            >
              <LocateFixed className={`h-4 w-4 ${geoStatus === 'loading' ? 'animate-spin' : ''}`} />
              <span>{geoStatus === 'loading' ? 'Szukam GPS...' : userPos ? 'Odśwież GPS' : 'Moja lokalizacja'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Podgląd mapy */}
      {mapTarget && mapTarget.lat !== null && mapTarget.lng !== null && (
        <section ref={mapRef} className="scroll-mt-3 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
          <div className="flex flex-col gap-2 border-b border-slate-100 px-3 py-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:px-4">
            <div className="flex min-w-0 items-center gap-2">
              <MapPin className="h-4 w-4 text-[#CD2E3A]" />
              <span className="truncate text-sm font-semibold text-slate-800">{mapTarget.name}</span>
              {mapTarget.ko && <span className="shrink-0 text-xs font-medium text-[#0047A0]">{mapTarget.ko}</span>}
            </div>
            {selectedId !== '__gps__' && selectedPlace && (
              <div className="grid grid-cols-2 gap-2">
                <a
                  href={buildNaverUrl(selectedPlace, userPos)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-2 text-xs font-medium text-white hover:bg-emerald-700 sm:min-h-0"
                >
                  <Navigation className="h-3 w-3" />
                  <span>Naver Map</span>
                  <ExternalLink className="h-3 w-3 opacity-80" />
                </a>
                <a
                  href={buildKakaoUrl(selectedPlace, userPos)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-center gap-1 rounded-lg bg-amber-400 px-2.5 py-2 text-xs font-medium text-slate-900 hover:bg-amber-500 sm:min-h-0"
                >
                  <Navigation className="h-3 w-3" />
                  <span>KakaoMap</span>
                  <ExternalLink className="h-3 w-3 opacity-80" />
                </a>
              </div>
            )}
          </div>
          {places.length > 0 && (
            <div className="flex gap-2 overflow-x-auto border-b border-slate-100 px-3 py-2 sm:hidden" aria-label="Wybierz miejsce na mapie">
              {places.map((place) => (
                <button
                  key={place.id}
                  type="button"
                  onClick={() => selectPlace(place.id, false)}
                  className={`min-h-[44px] shrink-0 rounded-full border px-3 py-2 text-xs font-medium ${
                    selectedId === place.id
                      ? 'border-[#0047A0] bg-[#0047A0] text-white'
                      : 'border-slate-200 bg-white text-slate-700'
                  }`}
                >
                  {place.name}
                </button>
              ))}
            </div>
          )}
          <iframe
            title={`Mapa: ${mapTarget.name}`}
            src={buildOsmEmbedUrl(mapTarget.lat, mapTarget.lng)}
            className="block h-[60vh] min-h-[460px] w-full border-0 sm:h-80 sm:min-h-0"
            loading="lazy"
          />
        </section>
      )}

      {/* Dodaj hotel / punkt */}
      <form onSubmit={handleAdd} className="grid grid-cols-2 gap-2 rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs sm:grid-cols-12 sm:p-4">
        <input
          type="text"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          placeholder="Nazwa hotelu lub miejsca..."
          className="col-span-2 rounded-lg border border-slate-300 px-3 py-2 text-base sm:col-span-3 sm:text-sm"
        />
        <input
          type="text"
          value={form.ko}
          onChange={(e) => setForm({ ...form, ko: e.target.value })}
          placeholder="Nazwa po koreańsku (opcjonalnie)"
          className="col-span-2 rounded-lg border border-slate-300 px-3 py-2 text-base sm:col-span-3 sm:text-sm"
        />
        <select
          aria-label="Kategoria miejsca"
          value={form.category}
          onChange={(e) => setForm({ ...form, category: e.target.value })}
          className="col-span-1 rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-base sm:col-span-2 sm:text-sm"
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <input
          type="number"
          step="any"
          inputMode="decimal"
          value={form.lat}
          onChange={(e) => setForm({ ...form, lat: e.target.value })}
          placeholder="Lat (np. 37.56)"
          className="col-span-1 rounded-lg border border-slate-300 px-3 py-2 text-base sm:col-span-1 sm:text-sm"
        />
        <input
          type="number"
          step="any"
          inputMode="decimal"
          value={form.lng}
          onChange={(e) => setForm({ ...form, lng: e.target.value })}
          placeholder="Lng (np. 126.97)"
          className="col-span-1 rounded-lg border border-slate-300 px-3 py-2 text-base sm:col-span-1 sm:text-sm"
        />
        <input
          type="text"
          value={form.note}
          onChange={(e) => setForm({ ...form, note: e.target.value })}
          placeholder="Notatka / adres"
          className="col-span-1 rounded-lg border border-slate-300 px-3 py-2 text-base sm:col-span-1 sm:text-sm"
        />
        <button
          type="submit"
          className="col-span-2 inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg bg-[#0047A0] px-3 py-2 text-sm font-medium text-white hover:bg-[#003880] sm:col-span-1 sm:min-h-0"
          title="Dodaj punkt"
        >
          <Plus className="h-4 w-4" />
          <span className="sm:hidden">Dodaj punkt</span>
        </button>
      </form>

      {/* Lista hoteli i punktów */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {places.map((place) => {
          const isSelected = selectedId === place.id;
          const dist =
            userPos && place.lat !== null && place.lng !== null
              ? haversineKm(userPos.lat, userPos.lng, place.lat, place.lng)
              : null;

          return (
            <div
              key={place.id}
              className={`rounded-xl border bg-white p-3.5 shadow-xs transition ${
                isSelected ? 'border-[#0047A0] ring-1 ring-[#0047A0]/30' : 'border-slate-200'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedId(place.id)}
                  className="min-w-0 flex-1 text-left"
                >
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                      {place.category === 'Hotel' && <Hotel className="h-3 w-3 text-[#0047A0]" />}
                      {place.category}
                    </span>
                    {dist !== null && (
                      <span className="rounded-full bg-[#0047A0]/10 px-2 py-0.5 text-[11px] font-semibold text-[#0047A0]">
                        {formatDistance(dist)}
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-sm font-bold text-slate-900">{place.name}</p>
                  {place.ko && <p className="text-xs font-medium text-[#0047A0]">{place.ko}</p>}
                  {place.note && <p className="mt-1 text-xs text-slate-500">{place.note}</p>}
                </button>

                <button
                  type="button"
                  onClick={() => handleDelete(place.id)}
                  className="inline-flex min-h-[34px] min-w-[34px] shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  title="Usuń punkt"
                  aria-label={`Usuń ${place.name}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-2.5">
                {place.lat !== null && place.lng !== null && (
                  <button
                    type="button"
                    onClick={() => selectPlace(place.id, true)}
                    className="min-h-[44px] rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 sm:min-h-0 sm:px-2.5 sm:py-1"
                  >
                    Podgląd mapy
                  </button>
                )}
                <a
                  href={buildNaverUrl(place, userPos)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-1 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700 hover:bg-emerald-100 sm:min-h-0 sm:px-2.5 sm:py-1"
                >
                  <span>Naver Map</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
                <a
                  href={buildKakaoUrl(place, userPos)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-1 rounded-lg bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800 hover:bg-amber-100 sm:min-h-0 sm:px-2.5 sm:py-1"
                >
                  <span>KakaoMap</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
