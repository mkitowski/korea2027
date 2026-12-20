import { useEffect, useState } from 'react';
import { ArrowLeftRight, Backpack, BookOpen, CalendarClock, MapPin, Navigation, RefreshCw, Wallet } from 'lucide-react';
import { fetchAll, INITIAL_DATA, isRemoteEnabled, mutateSheet } from './api/sheets';
import PackingTab from './components/PackingTab';
import TimelineTab from './components/TimelineTab';
import BudgetTab from './components/BudgetTab';
import CalculatorTab from './components/CalculatorTab';
import MapTab from './components/MapTab';
import InfoTab from './components/InfoTab';
import KoreaLiveBar from './components/KoreaLiveBar';

function TaegeukMark({ className = 'h-6 w-6' }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <circle cx="32" cy="32" r="30" fill="#ffffff" stroke="#e2e8f0" strokeWidth="2" />
      <path d="M32 6a26 26 0 0 1 0 52 13 13 0 0 1 0-26 13 13 0 0 0 0-26z" fill="#0047A0" />
      <path d="M32 6a26 26 0 0 0 0 52 13 13 0 0 0 0-26 13 13 0 0 1 0-26z" fill="#CD2E3A" />
    </svg>
  );
}

const TABS = [
  { id: 'Packing', label: 'Lista rzeczy', shortLabel: 'Lista', hangul: '준비물', icon: Backpack },
  { id: 'Timeline', label: 'Timeline', shortLabel: 'Timeline', hangul: '일정', icon: CalendarClock },
  { id: 'Budget', label: 'Budżet', shortLabel: 'Budżet', hangul: '예산', icon: Wallet },
  { id: 'Calculator', label: 'Kalkulator', shortLabel: 'Kurs', hangul: '환율', icon: ArrowLeftRight },
  { id: 'Map', label: 'Mapa', shortLabel: 'Mapa', hangul: '지도', icon: Navigation },
  { id: 'Info', label: 'Info Korea', shortLabel: 'Info', hangul: '정보', icon: BookOpen },
];

export default function App() {
  const [tab, setTab] = useState('Packing');
  const [data, setData] = useState(INITIAL_DATA);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async (clearError = true) => {
    setLoading(true);
    if (clearError) setError('');
    try {
      const res = await fetchAll();
      setData(res);
    } catch (err) {
      setError(`Błąd pobierania danych (${err.message}).`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (sheet, item) => {
    setData((prev) => ({ ...prev, [sheet]: [...prev[sheet], item] }));
    try {
      await mutateSheet(sheet, 'create', { item });
    } catch (err) {
      setError(`Błąd zapisu (${err.message})`);
      load(false);
    }
  };

  const handleUpdate = async (sheet, item) => {
    setData((prev) => ({
      ...prev,
      [sheet]: prev[sheet].map((r) => (r.id === item.id ? item : r)),
    }));
    try {
      await mutateSheet(sheet, 'update', { item });
    } catch (err) {
      setError(`Błąd aktualizacji (${err.message})`);
      load(false);
    }
  };

  const handleDelete = async (sheet, id) => {
    setData((prev) => ({
      ...prev,
      [sheet]: prev[sheet].filter((r) => r.id !== id),
    }));
    try {
      await mutateSheet(sheet, 'delete', { id });
    } catch (err) {
      setError(`Błąd usuwania (${err.message})`);
      load(false);
    }
  };

  return (
    <div className="min-h-screen pb-[calc(5.25rem+env(safe-area-inset-bottom))] sm:pb-8">
      <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
        <div className="h-1 w-full bg-gradient-to-r from-[#CD2E3A] via-slate-200 to-[#0047A0]" />
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-3 py-2.5 sm:px-4 sm:py-3">
          <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
            <TaegeukMark className="h-6 w-6 shrink-0" />
            <div className="flex items-baseline gap-2">
              <h1 className="truncate text-base font-bold tracking-tight text-slate-900 sm:text-lg">Korea 2027</h1>
              <span className="hidden text-xs font-medium text-[#0047A0] sm:inline">한국 여행</span>
            </div>
            <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium ${isRemoteEnabled() ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
              {isRemoteEnabled() ? 'Google Sheets' : 'Tryb lokalny'}
            </span>
          </div>

          <nav className="hidden gap-1 sm:flex">
            {TABS.map(({ id, label, hangul, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-left font-medium transition ${
                  tab === id ? 'bg-[#0047A0]/10 text-[#0047A0]' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="flex flex-col leading-tight">
                  <span className="text-sm">{label}</span>
                  <span className="text-[10px] opacity-65">{hangul}</span>
                </span>
              </button>
            ))}
          </nav>

          <button
            onClick={load}
            disabled={loading}
            className="inline-flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 active:bg-slate-100 disabled:opacity-50 sm:min-h-0 sm:min-w-0"
            title="Odśwież dane"
            aria-label="Odśwież dane"
          >
            <RefreshCw className={`h-4 w-4 sm:h-3.5 sm:w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Odśwież</span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-3 py-4 sm:px-4 sm:py-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-white/90 px-3.5 py-2.5 shadow-xs sm:mb-5 sm:gap-3 sm:px-4 sm:py-3">
          <div className="flex items-start gap-2.5 sm:items-center">
            <span className="mt-0.5 text-lg sm:mt-0" aria-hidden="true">🇰🇷</span>
            <div>
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <span className="text-sm font-semibold text-slate-900">Korea Południowa · 대한민국</span>
                <span className="rounded-full bg-[#CD2E3A]/10 px-2 py-0.5 text-[11px] font-medium text-[#CD2E3A] sm:text-xs">
                  15–26 lutego 2027
                </span>
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-slate-500 sm:mt-0.5 sm:gap-x-2">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3 w-3 shrink-0 text-[#0047A0]" />
                  인천·송도 Incheon / Songdo
                </span>
                <span>→</span>
                <span>제주·서귀포 Jeju / Seogwipo</span>
                <span>→</span>
                <span>서울 Seul</span>
              </div>
            </div>
          </div>
          <span className="hidden text-xs font-medium text-slate-400 sm:inline">즐거운 여행 되세요!</span>
        </div>

        <KoreaLiveBar />

        {error && (
          <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700">
            {error}
          </div>
        )}

        {tab === 'Packing' && (
          <PackingTab
            items={data.Packing}
            onCreate={(item) => handleCreate('Packing', item)}
            onUpdate={(item) => handleUpdate('Packing', item)}
            onDelete={(id) => handleDelete('Packing', id)}
          />
        )}
        {tab === 'Timeline' && (
          <TimelineTab
            items={data.Timeline}
            onCreate={(item) => handleCreate('Timeline', item)}
            onUpdate={(item) => handleUpdate('Timeline', item)}
            onDelete={(id) => handleDelete('Timeline', id)}
          />
        )}
        {tab === 'Budget' && (
          <BudgetTab
            items={data.Budget}
            onCreate={(item) => handleCreate('Budget', item)}
            onUpdate={(item) => handleUpdate('Budget', item)}
            onDelete={(id) => handleDelete('Budget', id)}
          />
        )}
        {tab === 'Calculator' && <CalculatorTab />}
        {tab === 'Map' && <MapTab />}
        {tab === 'Info' && <InfoTab />}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 z-20 flex border-t border-slate-200/90 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md sm:hidden">
        {TABS.map(({ id, shortLabel, icon: Icon }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`relative flex min-h-[56px] flex-1 flex-col items-center justify-center gap-1 py-2 text-[11px] font-medium transition active:bg-slate-50 ${
                active ? 'text-[#0047A0]' : 'text-slate-500'
              }`}
            >
              {active && (
                <span className="absolute top-0 h-0.5 w-8 rounded-full bg-[#0047A0]" />
              )}
              <Icon className="h-5 w-5" />
              <span>{shortLabel}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
