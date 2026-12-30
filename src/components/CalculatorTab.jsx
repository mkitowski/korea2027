import { useEffect, useState } from 'react';
import { ArrowLeftRight, RefreshCw } from 'lucide-react';
import {
  DEFAULT_KRW_PER_PLN,
  fetchKrwRate,
  loadCachedRate,
  saveCachedRate,
} from '../utils/currency';

const QUICK_KRW_AMOUNTS = [1000, 5000, 10000, 50000, 100000];

export default function CalculatorTab() {
  const cached = loadCachedRate();
  const [krwPerPln, setKrwPerPln] = useState(cached?.rate || DEFAULT_KRW_PER_PLN);
  const [rateSource, setRateSource] = useState(cached ? `cache (${cached.date || 'lokalnie'})` : 'domyślny');
  const [rateLoading, setRateLoading] = useState(false);

  const [krwInput, setKrwInput] = useState('10000');
  const [plnInput, setPlnInput] = useState(() => (10000 / (cached?.rate || DEFAULT_KRW_PER_PLN)).toFixed(2));

  const refreshRate = async () => {
    if (typeof fetch !== 'function') return;
    setRateLoading(true);
    try {
      const result = await fetchKrwRate();
      if (result) {
        setKrwPerPln(result.rate);
        setRateSource(`NBP/EBC (${result.date})`);
        const numericKrw = Number(krwInput);
        if (!Number.isNaN(numericKrw) && krwInput !== '') {
          setPlnInput((numericKrw / result.rate).toFixed(2));
        }
      }
    } catch {
      // keep cached or default rate offline
    } finally {
      setRateLoading(false);
    }
  };

  useEffect(() => {
    refreshRate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleKrwChange = (value) => {
    setKrwInput(value);
    if (value === '') {
      setPlnInput('');
      return;
    }
    const num = Number(value);
    if (!Number.isNaN(num) && krwPerPln > 0) {
      setPlnInput((num / krwPerPln).toFixed(2));
    }
  };

  const handlePlnChange = (value) => {
    setPlnInput(value);
    if (value === '') {
      setKrwInput('');
      return;
    }
    const num = Number(value);
    if (!Number.isNaN(num) && krwPerPln > 0) {
      setKrwInput(String(Math.round(num * krwPerPln)));
    }
  };

  const handleRateChange = (value) => {
    const num = Number(value);
    if (Number.isNaN(num) || num <= 0) return;
    setKrwPerPln(num);
    setRateSource('ręczny');
    saveCachedRate(num, 'ręczny');
    const numericKrw = Number(krwInput);
    if (!Number.isNaN(numericKrw) && krwInput !== '') {
      setPlnInput((numericKrw / num).toFixed(2));
    }
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      <section aria-label="Kalkulator walut KRW na PLN" className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ArrowLeftRight className="h-5 w-5 text-[#0047A0]" />
            <div>
              <h2 className="text-base font-bold text-slate-900">Kalkulator KRW ↔ PLN</h2>
              <p className="text-xs text-slate-500">Szybkie przeliczanie wonów koreańskich na złotówki (działa też offline).</p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500">
            <label className="inline-flex items-center gap-1">
              <span>1 PLN =</span>
              <input
                type="number"
                inputMode="decimal"
                step="any"
                aria-label="Kurs KRW za 1 PLN"
                value={krwPerPln}
                onChange={(e) => handleRateChange(e.target.value)}
                className="w-16 rounded border border-slate-200 px-1.5 py-1 text-right font-mono text-xs text-slate-800 focus:border-[#0047A0] focus:outline-none"
              />
              <span>KRW</span>
            </label>
            <button
              type="button"
              onClick={refreshRate}
              disabled={rateLoading}
              className="inline-flex items-center gap-1 rounded border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
              title="Odśwież kurs walut"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${rateLoading ? 'animate-spin' : ''}`} />
              <span>{rateSource}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
          <label className="block rounded-xl border border-slate-200 bg-slate-50/60 p-3">
            <span className="mb-1.5 block text-xs font-medium text-slate-500">Kwota w wonach (KRW ₩)</span>
            <input
              type="number"
              inputMode="decimal"
              aria-label="Kwota w KRW"
              value={krwInput}
              onChange={(e) => handleKrwChange(e.target.value)}
              placeholder="np. 10000"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 font-mono text-lg font-bold text-slate-900 focus:border-[#0047A0] focus:outline-none"
            />
          </label>
          <label className="block rounded-xl border border-slate-200 bg-slate-50/60 p-3">
            <span className="mb-1.5 block text-xs font-medium text-slate-500">Kwota w złotych (PLN)</span>
            <input
              type="number"
              inputMode="decimal"
              aria-label="Kwota w PLN"
              value={plnInput}
              onChange={(e) => handlePlnChange(e.target.value)}
              placeholder="np. 27.78"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 font-mono text-lg font-bold text-[#0047A0] focus:border-[#0047A0] focus:outline-none"
            />
          </label>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-400">Szybkie kwoty:</span>
          {QUICK_KRW_AMOUNTS.map((amount) => (
            <button
              key={amount}
              type="button"
              onClick={() => handleKrwChange(String(amount))}
              className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-[#0047A0]/40 hover:bg-[#0047A0]/5 hover:text-[#0047A0]"
            >
              {amount.toLocaleString('pl-PL')} ₩
            </button>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
        <h3 className="mb-2.5 text-sm font-semibold text-slate-800">Ściągawka orientacyjnych cen</h3>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[1000, 5000, 10000, 50000].map((krw) => (
            <div key={krw} className="rounded-lg bg-slate-50 px-3 py-2">
              <p className="font-mono text-xs text-slate-500">{krw.toLocaleString('pl-PL')} ₩</p>
              <p className="font-mono text-sm font-bold text-[#0047A0]">
                {(krw / krwPerPln).toFixed(2)} PLN
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
