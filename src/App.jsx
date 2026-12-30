import { useEffect, useState } from 'react';
import { ArrowLeftRight, Backpack, BookOpen, CalendarClock, Compass, Menu, Moon, Navigation, RefreshCw, Wallet, X } from 'lucide-react';
import { fetchAll, INITIAL_DATA, mutateSheet } from './api/sheets';
import PackingTab from './components/PackingTab';
import TimelineTab from './components/TimelineTab';
import ItineraryTab from './components/ItineraryTab';
import JetLagTab from './components/JetLagTab';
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
  { id: 'Itinerary', label: 'Plan wyprawy', shortLabel: 'Plan', hangul: '여행일정', icon: Compass },
  { id: 'JetLag', label: 'Jet lag +8h', shortLabel: 'Jet lag', hangul: '시차적응', icon: Moon },
  { id: 'Packing', label: 'Lista rzeczy', shortLabel: 'Lista', hangul: '준비물', icon: Backpack },
  { id: 'Timeline', label: 'Timeline', shortLabel: 'Zadania', hangul: '체크', icon: CalendarClock },
  { id: 'Budget', label: 'Budżet', shortLabel: 'Budżet', hangul: '예산', icon: Wallet },
  { id: 'Calculator', label: 'Kalkulator', shortLabel: 'Kurs', hangul: '환율', icon: ArrowLeftRight },
  { id: 'Map', label: 'Mapa', shortLabel: 'Mapa', hangul: '지도', icon: Navigation },
  { id: 'Info', label: 'Info Korea', shortLabel: 'Info', hangul: '정보', icon: BookOpen },
];

export default function App() {
  const [tab, setTab] = useState('Itinerary');
  const [data, setData] = useState(INITIAL_DATA);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);

  const isPackingDone = data.Packing.length > 0 && data.Packing.every((item) => item.packed);
  const isTimelineDone = data.Timeline.length > 0 && data.Timeline.every((item) => item.status === 'Gotowe');

  const visibleTabs = TABS.filter((t) => {
    if (t.id === 'Packing' && isPackingDone) return false;
    if (t.id === 'Timeline' && isTimelineDone) return false;
    return true;
  });

  const activeTab = visibleTabs.some((t) => t.id === tab) ? tab : (visibleTabs[0]?.id || 'Itinerary');

  useEffect(() => {
    if (activeTab !== tab) {
      setTab(activeTab);
    }
  }, [activeTab, tab]);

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

  useEffect(() => {
    if (!menuOpen) return undefined;
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [menuOpen]);

  const handleCreate = async (sheet, item) => {
    setData((prev) => ({ ...prev, [sheet]: [...prev[sheet], item] }));
    try {
      await mutateSheet(sheet, 'create', { item });
      return true;
    } catch (err) {
      setError(`Błąd zapisu (${err.message})`);
      load(false);
      return false;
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
    <div className="min-h-screen pb-20 min-[1200px]:pb-8">
      <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
        <div className="h-1 w-full bg-gradient-to-r from-[#CD2E3A] via-slate-200 to-[#0047A0]" />
        <div className="relative mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:px-4 sm:py-3">
          <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
            <TaegeukMark className="h-6 w-6 shrink-0" />
            <div className="flex items-baseline gap-2">
              <h1 className="truncate text-base font-bold tracking-tight text-slate-900 sm:text-lg">Korea 2027</h1>
              <span className="hidden text-xs font-medium text-[#0047A0] sm:inline">한국 여행</span>
            </div>
          </div>

          <nav aria-label="Nawigacja główna" className="hidden gap-0.5 min-[1200px]:flex">
            {visibleTabs.map(({ id, label, hangul, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-left font-medium transition ${
                  activeTab === id ? 'bg-[#0047A0]/10 text-[#0047A0]' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="flex flex-col leading-tight">
                  <span className="text-xs lg:text-sm">{label}</span>
                  <span className="text-[10px] opacity-65">{hangul}</span>
                </span>
              </button>
            ))}
          </nav>

          <div className="relative min-[1200px]:hidden">
            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-label={menuOpen ? 'Zamknij menu' : 'Otwórz menu'}
              aria-expanded={menuOpen}
              aria-controls="compact-navigation"
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 active:bg-slate-100"
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            {menuOpen && (
              <nav
                id="compact-navigation"
                aria-label="Nawigacja główna"
                className="absolute right-0 top-full z-30 mt-2 max-h-[min(70vh,32rem)] w-64 overflow-y-auto rounded-xl border border-slate-200 bg-white p-2 shadow-xl"
              >
                {visibleTabs.map(({ id, label, hangul, icon: Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setTab(id);
                      setMenuOpen(false);
                    }}
                    className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition ${
                      activeTab === id ? 'bg-[#0047A0]/10 text-[#0047A0]' : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="flex flex-col leading-tight">
                      <span className="text-sm font-medium">{label}</span>
                      <span className="text-[10px] opacity-65">{hangul}</span>
                    </span>
                  </button>
                ))}
              </nav>
            )}
          </div>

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
        <KoreaLiveBar mode="header" />
      </header>

      <main className="mx-auto max-w-5xl px-3 py-4 sm:px-4 sm:py-6">
        <KoreaLiveBar mode="desktop" />

        {error && (
          <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700">
            {error}
          </div>
        )}

        {activeTab === 'Itinerary' && (
          <ItineraryTab
            items={data.Itinerary}
            onCreate={(item) => handleCreate('Itinerary', item)}
            onUpdate={(item) => handleUpdate('Itinerary', item)}
            onDelete={(id) => handleDelete('Itinerary', id)}
          />
        )}
        {activeTab === 'JetLag' && (
          <JetLagTab
            items={data.JetLag}
            onCreate={(item) => handleCreate('JetLag', item)}
            onUpdate={(item) => handleUpdate('JetLag', item)}
            onDelete={(id) => handleDelete('JetLag', id)}
          />
        )}
        {activeTab === 'Packing' && (
          <PackingTab
            items={data.Packing}
            onCreate={(item) => handleCreate('Packing', item)}
            onUpdate={(item) => handleUpdate('Packing', item)}
            onDelete={(id) => handleDelete('Packing', id)}
          />
        )}
        {activeTab === 'Timeline' && (
          <TimelineTab
            items={data.Timeline}
            onCreate={(item) => handleCreate('Timeline', item)}
            onUpdate={(item) => handleUpdate('Timeline', item)}
            onDelete={(id) => handleDelete('Timeline', id)}
          />
        )}
        {activeTab === 'Budget' && (
          <BudgetTab
            items={data.Budget}
            onCreate={(item) => handleCreate('Budget', item)}
            onUpdate={(item) => handleUpdate('Budget', item)}
            onDelete={(id) => handleDelete('Budget', id)}
          />
        )}
        {activeTab === 'Calculator' && <CalculatorTab />}
        {activeTab === 'Map' && (
          <MapTab
            items={data.Locations}
            onCreate={(item) => handleCreate('Locations', item)}
            onDelete={(id) => handleDelete('Locations', id)}
            dataLoaded={!loading}
          />
        )}
        {activeTab === 'Info' && <InfoTab />}

        <footer className="mt-8 text-center text-[11px] font-medium tracking-wide text-slate-400">
          Kitek 2026
        </footer>
      </main>

    </div>
  );
}
