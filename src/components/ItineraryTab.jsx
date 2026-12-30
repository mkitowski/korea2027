import { useMemo, useState } from 'react';
import { Camera, Check, Clock, ExternalLink, MapPin, Pencil, Plus, Trash2, Utensils, X } from 'lucide-react';

const CATEGORIES = ['Zwiedzanie', 'Foto', 'Jedzenie', 'Transport', 'Nocleg'];

const CATEGORY_STYLE = {
  Zwiedzanie: 'bg-sky-50 text-sky-700 border-sky-200',
  Foto: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Jedzenie: 'bg-amber-50 text-amber-800 border-amber-200',
  Transport: 'bg-slate-100 text-slate-700 border-slate-200',
  Nocleg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

const DAY_TITLES = {
  '2027-02-16': 'Wyjazd z buforem i „polski zegar” w locie',
  '2027-02-17': 'Przylot i rozruch w Jongno (czas lokalny)',
  '2027-02-18': 'Klasyczny Seul i Namsan (czas lokalny)',
  '2027-02-19': 'DDP i nocny finał (czas lokalny)',
  '2027-02-20': 'Check-out i wylot (czas lokalny)',
};

const NON_KOREA_DISTRICTS = new Set(['gdańsk', 'gdn', 'gdn → hel', 'helsinki (hel)', 'hel → icn', 'icn → gdn']);

const NAVER_PLACE_QUERIES = [
  [/glue hotel/i, '글루호텔 종로'],
  [/gyeongbokgung/i, '경복궁'],
  [/bukchon/i, '북촌한옥마을'],
  [/cheonggyecheon/i, '청계천'],
  [/myeong-dong|myeongdong/i, '명동'],
  [/n seoul tower/i, 'N서울타워'],
  [/namsan/i, '남산'],
  [/\bddp\b/i, '동대문디자인플라자'],
  [/incheon|\bicn\b/i, '인천국제공항'],
  [/dongdaemun/i, '동대문'],
  [/jongno/i, '종로'],
];

function getNaverMapUrl(item) {
  const district = String(item.district || '').trim();
  const title = String(item.title || '').trim();
  if (!title) return null;
  if (NON_KOREA_DISTRICTS.has(district.toLowerCase())) return null;
  if (/^(pobudka|sen|pakowanie)/i.test(title)) return null;

  const combined = `${title} ${district}`;
  for (const [pattern, koQuery] of NAVER_PLACE_QUERIES) {
    if (pattern.test(combined)) {
      return `https://map.naver.com/p/search/${encodeURIComponent(koQuery)}`;
    }
  }

  if (!district) return null;
  const query = /^seul$/i.test(district) ? title : `${title} ${district}`;
  return `https://map.naver.com/p/search/${encodeURIComponent(query)}`;
}

function getTimeSortMinutes(time) {
  const str = String(time || '').trim();
  const match = /^(\d{1,2}):(\d{2})/.exec(str);
  if (!match) return Number.MAX_SAFE_INTEGER;
  let minutes = Number(match[1]) * 60 + Number(match[2]);
  if (/polskiego zegara/i.test(str) && Number(match[1]) < 5) {
    minutes += 24 * 60;
  }
  return minutes;
}

function getZonedDateTime(now, timeZone) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(now);
  const get = (type) => parts.find((p) => p.type === type)?.value || '00';
  const hour = Number(get('hour')) % 24;
  const minute = Number(get('minute'));
  return {
    date: `${get('year')}-${get('month')}-${get('day')}`,
    minutes: hour * 60 + minute,
    clock: `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`,
  };
}

function addDaysIso(iso, days) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
  if (!match) return iso;
  const dt = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]) + days));
  return dt.toISOString().slice(0, 10);
}

function toCompareKey(date, minutes) {
  return `${date}T${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
}

function getItemTimeKeys(item) {
  const date = String(item.date || '').trim();
  const str = String(item.time || '').trim();
  const rangeMatch = /^(\d{1,2}):(\d{2})(?:\s*[–-]\s*(\d{1,2}):(\d{2}))?/.exec(str);
  if (!date || !rangeMatch) return null;

  const startMin = Number(rangeMatch[1]) * 60 + Number(rangeMatch[2]);
  const endMin = rangeMatch[3] !== undefined
    ? Number(rangeMatch[3]) * 60 + Number(rangeMatch[4])
    : startMin + 30;

  const isPlOvernight = /polskiego zegara/i.test(str) && Number(rangeMatch[1]) < 5;
  const startDate = isPlOvernight ? addDaysIso(date, 1) : date;
  const endDate = endMin < startMin ? addDaysIso(startDate, 1) : startDate;

  return {
    usePolishClock: date === '2027-02-16' || /polskiego zegara/i.test(str),
    startKey: toCompareKey(startDate, startMin),
    endKey: toCompareKey(endDate, endMin),
  };
}

function formatDisplayDate(iso) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
  if (!match) return iso || '';
  return `${match[3]}.${match[2]}.${match[1]}`;
}

export default function ItineraryTab({ items = [], onCreate, onUpdate, onDelete, now }) {
  const [selectedDay, setSelectedDay] = useState('ALL');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [isAddFormOpen, setIsAddFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState({});
  const [form, setForm] = useState({
    day: '1',
    date: '',
    time: '09:00',
    title: '',
    district: '',
    category: 'Zwiedzanie',
    notes: '',
  });

  const doneCount = items.filter((i) => i.done).length;
  const totalCount = items.length;
  const pct = totalCount ? Math.round((doneCount / totalCount) * 100) : 0;

  const nowStatus = useMemo(() => {
    const refNow = now instanceof Date ? now : new Date();
    const kstNow = getZonedDateTime(refNow, 'Asia/Seoul');
    const plNow = getZonedDateTime(refNow, 'Europe/Warsaw');
    const kstKey = toCompareKey(kstNow.date, kstNow.minutes);
    const plKey = toCompareKey(plNow.date, plNow.minutes);

    const chronological = [...items].sort((a, b) => {
      const dayDiff = (Number(a.day) || 1) - (Number(b.day) || 1);
      if (dayDiff !== 0) return dayDiff;
      return getTimeSortMinutes(a.time) - getTimeSortMinutes(b.time);
    });

    let currentItem = null;
    let nextItem = null;

    for (const item of chronological) {
      const keys = getItemTimeKeys(item);
      if (!keys) continue;
      const cmpKey = keys.usePolishClock ? plKey : kstKey;
      if (cmpKey >= keys.startKey && cmpKey < keys.endKey) {
        currentItem = item;
        break;
      }
      if (!nextItem && cmpKey < keys.startKey && !item.done) {
        nextItem = item;
      }
    }

    if (!currentItem && !nextItem) {
      nextItem = chronological.find((i) => !i.done && (getItemTimeKeys(i)?.startKey || '') > kstKey) || null;
    }

    const activeItem = currentItem || nextItem;
    const isDuringTrip = kstNow.date >= '2027-02-16' && kstNow.date <= '2027-02-20';
    return {
      kstNow,
      currentItem,
      nextItem,
      activeId: activeItem?.id || null,
      isCurrent: Boolean(currentItem),
      isDuringTrip,
    };
  }, [items, now]);

  const availableDays = useMemo(() => {
    const days = new Set(items.map((i) => Number(i.day) || 1));
    return [...days].sort((a, b) => a - b);
  }, [items]);

  const filtered = useMemo(() => {
    return items.filter((item) => {
      const dayMatch = selectedDay === 'ALL' || Number(item.day) === Number(selectedDay);
      const catMatch = selectedCategory === 'ALL' || item.category === selectedCategory;
      return dayMatch && catMatch;
    });
  }, [items, selectedDay, selectedCategory]);

  const groupedByDay = useMemo(() => {
    const map = new Map();
    const sorted = [...filtered].sort((a, b) => {
      const dayDiff = (Number(a.day) || 1) - (Number(b.day) || 1);
      if (dayDiff !== 0) return dayDiff;
      const minDiff = getTimeSortMinutes(a.time) - getTimeSortMinutes(b.time);
      if (minDiff !== 0) return minDiff;
      return (a.time || '').localeCompare(b.time || '');
    });
    for (const item of sorted) {
      const day = Number(item.day) || 1;
      if (!map.has(day)) {
        map.set(day, { day, date: item.date || '', list: [] });
      }
      const group = map.get(day);
      if (!group.date && item.date) group.date = item.date;
      group.list.push(item);
    }
    return [...map.values()];
  }, [filtered]);

  const handleAdd = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    onCreate({
      id: crypto.randomUUID(),
      day: Number(form.day) || 1,
      date: form.date,
      time: form.time.trim() || '09:00',
      title: form.title.trim(),
      district: form.district.trim(),
      category: form.category,
      notes: form.notes.trim(),
      done: false,
    });
    setForm({
      day: form.day,
      date: form.date,
      time: '09:00',
      title: '',
      district: '',
      category: 'Zwiedzanie',
      notes: '',
    });
    setIsAddFormOpen(false);
  };

  const startEdit = (item) => {
    setEditingId(item.id);
    setDraft({ ...item, day: String(item.day ?? 1) });
  };

  const saveEdit = () => {
    if (!draft.title?.trim()) return;
    onUpdate({
      ...draft,
      day: Number(draft.day) || 1,
      title: draft.title.trim(),
      district: (draft.district || '').trim(),
      notes: (draft.notes || '').trim(),
      time: (draft.time || '').trim(),
    });
    setEditingId(null);
  };

  return (
    <div className="space-y-2.5 sm:space-y-4">
      <div className="rounded-xl border border-slate-200 bg-white p-2.5 shadow-xs sm:p-3.5">
        <div className="mb-1.5 flex items-center justify-between gap-2 text-xs font-medium sm:text-sm">
          <div className="min-w-0">
            <span className="truncate text-slate-700">Plan wyprawy · Seul (solo)</span>
            <p className="hidden text-xs font-normal text-slate-500 sm:block">
              Harmonogram dzień po dniu z szybkimi filtrami foto i jedzenia (honbap).
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <span className="text-[#0047A0]">
              Zrobione {doneCount} z {totalCount} ({pct}%)
            </span>
            <button
              type="button"
              onClick={() => setIsAddFormOpen((open) => !open)}
              className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#0047A0] text-white shadow-sm hover:bg-[#003880] active:bg-[#002e6b] sm:h-8 sm:w-8"
              title={isAddFormOpen ? 'Zamknij formularz punktu' : 'Dodaj punkt planu'}
              aria-label={isAddFormOpen ? 'Zamknij formularz punktu' : 'Dodaj punkt planu'}
              aria-expanded={isAddFormOpen}
            >
              {isAddFormOpen ? <X className="h-3.5 w-3.5 sm:h-4 sm:w-4" /> : <Plus className="h-3.5 w-3.5 sm:h-4 sm:w-4" />}
            </button>
          </div>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 sm:h-2">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#CD2E3A] to-[#0047A0] transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Kafelek "Tu jesteśmy" */}
      {items.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-1.5 rounded-xl border border-[#CD2E3A]/30 bg-[#CD2E3A]/5 px-3 py-2">
          <div className="flex items-center gap-2">
            <span className="relative flex h-3 w-3 items-center justify-center">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#CD2E3A]/60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#CD2E3A]" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wide text-[#CD2E3A]">
              Tu jesteśmy
            </span>
            <span className="text-xs font-medium text-slate-600">
              {formatDisplayDate(nowStatus.kstNow.date)} · {nowStatus.kstNow.clock} KST
            </span>
          </div>
          <span className="text-xs font-medium text-slate-700">
            {nowStatus.currentItem
              ? `Teraz: ${nowStatus.currentItem.title}`
              : nowStatus.nextItem
                ? `${nowStatus.isDuringTrip ? 'Kolejny punkt' : 'Start'}: ${formatDisplayDate(nowStatus.nextItem.date)} · ${nowStatus.nextItem.time}`
                : 'Wszystkie zaplanowane punkty za Tobą'}
          </span>
        </div>
      )}

      {/* Filtry po dniu i szybki podgląd Foto / Jedzenie */}
      <div className="space-y-1.5 rounded-xl border border-slate-200 bg-white p-2 shadow-xs sm:p-3">
        <div className="flex items-center gap-1 overflow-x-auto pb-0.5 sm:flex-wrap sm:overflow-visible sm:pb-0">
          <button
            type="button"
            onClick={() => setSelectedDay('ALL')}
            className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium transition ${
              selectedDay === 'ALL'
                ? 'bg-[#0047A0] text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Wszystkie dni
          </button>
          {availableDays.map((day) => (
            <button
              key={day}
              type="button"
              onClick={() => setSelectedDay(day)}
              className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium transition ${
                Number(selectedDay) === day
                  ? 'bg-[#0047A0] text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Dzień {day}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 overflow-x-auto border-t border-slate-100 pt-1.5 pb-0.5 sm:flex-wrap sm:overflow-visible sm:pb-0">
          <button
            type="button"
            onClick={() => setSelectedCategory('ALL')}
            className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium transition ${
              selectedCategory === 'ALL'
                ? 'bg-slate-800 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Wszystkie kategorie
          </button>
          <button
            type="button"
            onClick={() => setSelectedCategory(selectedCategory === 'Foto' ? 'ALL' : 'Foto')}
            className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium transition ${
              selectedCategory === 'Foto'
                ? 'bg-indigo-600 text-white'
                : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
            }`}
          >
            <Camera className="h-3.5 w-3.5" />
            Miejscówki foto
          </button>
          <button
            type="button"
            onClick={() => setSelectedCategory(selectedCategory === 'Jedzenie' ? 'ALL' : 'Jedzenie')}
            className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium transition ${
              selectedCategory === 'Jedzenie'
                ? 'bg-amber-600 text-white'
                : 'bg-amber-50 text-amber-800 hover:bg-amber-100'
            }`}
          >
            <Utensils className="h-3.5 w-3.5" />
            Jedzenie (Solo / Honbap)
          </button>
          {['Zwiedzanie', 'Transport', 'Nocleg'].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(selectedCategory === cat ? 'ALL' : cat)}
              className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium transition ${
                selectedCategory === cat
                  ? 'bg-slate-800 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {selectedCategory === 'Jedzenie' && (
          <p className="rounded-lg bg-amber-50/80 px-3 py-1.5 text-xs text-amber-900">
            Filtr solo (honbap): miejsca bez alkoholu, bez ryb i owoców morza.
          </p>
        )}
        {selectedCategory === 'Foto' && (
          <p className="rounded-lg bg-indigo-50/80 px-3 py-1.5 text-xs text-indigo-900">
            Sprzęt: Nikon D750 — na mrozie noś zapasową baterię w wewnętrznej kieszeni.
          </p>
        )}
      </div>

      {isAddFormOpen && (
        <form onSubmit={handleAdd} className="grid grid-cols-2 gap-2 rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs sm:grid-cols-12 sm:p-4">
          <input
            type="number"
            min="1"
            value={form.day}
            onChange={(e) => setForm({ ...form, day: e.target.value })}
            placeholder="Dzień"
            aria-label="Dzień"
            className="rounded-lg border border-slate-300 px-3 py-2 text-base sm:col-span-2 sm:text-sm"
          />
          <input
            type="date"
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
            aria-label="Data"
            className="rounded-lg border border-slate-300 px-3 py-2 text-base sm:col-span-3 sm:text-sm"
          />
          <input
            type="text"
            value={form.time}
            onChange={(e) => setForm({ ...form, time: e.target.value })}
            placeholder="np. 09:00–11:30"
            aria-label="Godzina"
            className="rounded-lg border border-slate-300 px-3 py-2 text-base sm:col-span-2 sm:text-sm"
          />
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            aria-label="Kategoria"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-base sm:col-span-3 sm:text-sm"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <input
            type="text"
            value={form.district}
            onChange={(e) => setForm({ ...form, district: e.target.value })}
            placeholder="Dzielnica (np. Jongno-gu)"
            className="col-span-2 rounded-lg border border-slate-300 px-3 py-2 text-base sm:col-span-2 sm:text-sm"
          />
          <input
            type="text"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="Tytuł / miejsce w Seulu..."
            className="col-span-2 rounded-lg border border-slate-300 px-3 py-2 text-base sm:col-span-6 sm:text-sm"
          />
          <input
            type="text"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            placeholder="Notatki / wskazówki (foto, honbap, metro)..."
            className="col-span-2 rounded-lg border border-slate-300 px-3 py-2 text-base sm:col-span-4 sm:text-sm"
          />
          <button
            type="submit"
            className="col-span-2 inline-flex min-h-[44px] items-center justify-center gap-1 rounded-lg bg-[#0047A0] px-4 py-2 text-sm font-medium text-white hover:bg-[#003880] sm:col-span-2 sm:min-h-0"
          >
            <Plus className="h-4 w-4" /> Dodaj
          </button>
        </form>
      )}

      {groupedByDay.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-400">
          Brak punktów planu dla wybranych filtrów.
        </div>
      ) : (
        <div className="space-y-4">
          {groupedByDay.map(({ day, date, list }) => {
            const dayDone = list.filter((i) => i.done).length;
            return (
              <section key={day} className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs sm:p-4">
                <div className="mb-3 flex items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <h3 className="text-base font-bold text-slate-900">Dzień {day}</h3>
                    {date && (
                      <span className="text-xs font-medium text-slate-500">
                        {formatDisplayDate(date)}
                      </span>
                    )}
                    {DAY_TITLES[date] && (
                      <span className="text-xs font-medium text-[#0047A0]">
                        — {DAY_TITLES[date]}
                      </span>
                    )}
                  </div>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                    {dayDone}/{list.length}
                  </span>
                </div>

                <ol className="relative space-y-2.5 border-l-2 border-slate-200 pl-4">
                  {list.map((item) => {
                    const isActivePoint = nowStatus.activeId === item.id;
                    return (
                    <li key={item.id} className="relative">
                      <span
                        className={`absolute -left-[21px] top-3 h-2.5 w-2.5 rounded-full border-2 border-white ${
                          item.done
                            ? 'bg-emerald-500'
                            : isActivePoint && nowStatus.isCurrent
                              ? 'bg-[#CD2E3A] ring-4 ring-[#CD2E3A]/20'
                              : isActivePoint
                                ? 'bg-[#0047A0] ring-4 ring-[#0047A0]/15'
                                : 'bg-[#0047A0]'
                        }`}
                      />
                      {editingId === item.id ? (
                        <div className="grid grid-cols-2 gap-2 rounded-lg border border-slate-200 bg-slate-50 p-2.5 sm:grid-cols-12">
                          <input
                            type="number"
                            min="1"
                            value={draft.day}
                            onChange={(e) => setDraft({ ...draft, day: e.target.value })}
                            className="rounded border border-slate-300 bg-white px-2 py-1.5 text-sm sm:col-span-2"
                          />
                          <input
                            type="date"
                            value={draft.date || ''}
                            onChange={(e) => setDraft({ ...draft, date: e.target.value })}
                            className="rounded border border-slate-300 bg-white px-2 py-1.5 text-sm sm:col-span-3"
                          />
                          <input
                            type="text"
                            value={draft.time || ''}
                            onChange={(e) => setDraft({ ...draft, time: e.target.value })}
                            placeholder="Godzina"
                            className="rounded border border-slate-300 bg-white px-2 py-1.5 text-sm sm:col-span-2"
                          />
                          <select
                            value={draft.category || 'Zwiedzanie'}
                            onChange={(e) => setDraft({ ...draft, category: e.target.value })}
                            className="rounded border border-slate-300 bg-white px-2 py-1.5 text-sm sm:col-span-2"
                          >
                            {CATEGORIES.map((c) => (
                              <option key={c} value={c}>{c}</option>
                            ))}
                          </select>
                          <input
                            type="text"
                            value={draft.district || ''}
                            onChange={(e) => setDraft({ ...draft, district: e.target.value })}
                            placeholder="Dzielnica"
                            className="col-span-2 rounded border border-slate-300 bg-white px-2 py-1.5 text-sm sm:col-span-3"
                          />
                          <input
                            type="text"
                            value={draft.title || ''}
                            onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                            placeholder="Tytuł / miejsce"
                            className="col-span-2 rounded border border-slate-300 bg-white px-2 py-1.5 text-sm sm:col-span-6"
                          />
                          <input
                            type="text"
                            value={draft.notes || ''}
                            onChange={(e) => setDraft({ ...draft, notes: e.target.value })}
                            placeholder="Notatki"
                            className="col-span-2 rounded border border-slate-300 bg-white px-2 py-1.5 text-sm sm:col-span-4"
                          />
                          <div className="col-span-2 flex justify-end gap-1 sm:col-span-2">
                            <button
                              type="button"
                              onClick={saveEdit}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white hover:bg-emerald-700"
                              aria-label="Zapisz zmiany"
                            >
                              <Check className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingId(null)}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-slate-200 text-slate-700 hover:bg-slate-300"
                              aria-label="Anuluj edycję"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className={`flex items-start justify-between gap-2 rounded-lg border p-2.5 transition ${
                          item.done
                            ? 'border-slate-100 bg-slate-50/70'
                            : isActivePoint && nowStatus.isCurrent
                              ? 'border-[#CD2E3A]/50 bg-[#CD2E3A]/[0.04] shadow-xs'
                              : isActivePoint
                                ? 'border-[#0047A0]/40 bg-[#0047A0]/[0.03] shadow-xs'
                                : 'border-slate-200/80 bg-white'
                        }`}>
                          <div className="flex min-w-0 flex-1 items-start gap-2.5">
                            <button
                              type="button"
                              onClick={() => onUpdate({ ...item, done: !item.done })}
                              aria-label={item.done ? `Oznacz jako niezrobione: ${item.title}` : `Oznacz jako zrobione: ${item.title}`}
                              className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition ${
                                item.done
                                  ? 'border-emerald-600 bg-emerald-600 text-white'
                                  : 'border-slate-300 bg-white hover:border-[#0047A0]'
                              }`}
                            >
                              {item.done && <Check className="h-3.5 w-3.5" />}
                            </button>
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-1.5">
                                {isActivePoint && !item.done && (
                                  <span
                                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                                      nowStatus.isCurrent
                                        ? 'bg-[#CD2E3A] text-white'
                                        : 'bg-[#0047A0] text-white'
                                    }`}
                                  >
                                    {nowStatus.isCurrent ? 'Teraz' : 'Następny'}
                                  </span>
                                )}
                                {item.time && (
                                  <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-slate-700">
                                    <Clock className="h-3 w-3 text-slate-400" />
                                    {item.time}
                                  </span>
                                )}
                                <span className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                                  CATEGORY_STYLE[item.category] || 'bg-slate-100 text-slate-700 border-slate-200'
                                }`}>
                                  {item.category}
                                </span>
                                {item.district && (
                                  <span className="inline-flex items-center gap-0.5 text-xs text-slate-500">
                                    <MapPin className="h-3 w-3 text-slate-400" />
                                    {item.district}
                                  </span>
                                )}
                                {(() => {
                                  const naverUrl = getNaverMapUrl(item);
                                  if (!naverUrl) return null;
                                  return (
                                    <a
                                      href={naverUrl}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="inline-flex items-center gap-0.5 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 hover:bg-emerald-100"
                                      aria-label={`Otwórz w Naver Map: ${item.title}`}
                                    >
                                      Naver
                                      <ExternalLink className="h-2.5 w-2.5" />
                                    </a>
                                  );
                                })()}
                              </div>
                              <p className={`mt-1 text-sm font-semibold ${
                                item.done ? 'text-slate-400 line-through' : 'text-slate-900'
                              }`}>
                                {item.title}
                              </p>
                              {item.notes && (
                                <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
                                  {item.notes}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex shrink-0 items-center gap-1">
                            <button
                              type="button"
                              onClick={() => startEdit(item)}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                              aria-label={`Edytuj ${item.title}`}
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDelete(item.id)}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                              aria-label={`Usuń ${item.title}`}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      )}
                    </li>
                    );
                  })}
                </ol>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
