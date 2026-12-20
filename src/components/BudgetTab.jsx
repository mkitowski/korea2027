import { useEffect, useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import {
  DEFAULT_KRW_PER_PLN,
  fetchKrwRate,
  loadCachedRate,
  toPln,
} from '../utils/currency';

export default function BudgetTab({ items, onCreate, onUpdate, onDelete }) {
  const [isAddFormOpen, setIsAddFormOpen] = useState(false);
  const [form, setForm] = useState({
    category: 'Transport',
    item: '',
    estimated: '',
    actual: '',
    currency: 'PLN',
    note: '',
  });

  const cached = loadCachedRate();
  const [krwPerPln, setKrwPerPln] = useState(cached?.rate || DEFAULT_KRW_PER_PLN);

  useEffect(() => {
    let active = true;
    fetchKrwRate()
      .then((res) => {
        if (active && res) setKrwPerPln(res.rate);
      })
      .catch(() => {
        // keep cached or default rate offline
      });
    return () => {
      active = false;
    };
  }, []);

  const hasKrwItems = items.some((i) => i.currency === 'KRW');
  const totalEstimated = Math.round(items.reduce((sum, i) => sum + toPln(i.estimated, i.currency, krwPerPln), 0));
  const totalActual = Math.round(items.reduce((sum, i) => sum + toPln(i.actual, i.currency, krwPerPln), 0));
  const remaining = totalEstimated - totalActual;

  const handleAdd = (e) => {
    e.preventDefault();
    if (!form.item.trim()) return;
    onCreate({
      id: crypto.randomUUID(),
      category: form.category.trim() || 'Inne',
      item: form.item.trim(),
      estimated: Number(form.estimated) || 0,
      actual: Number(form.actual) || 0,
      currency: form.currency || 'PLN',
      note: form.note.trim(),
    });
    setForm({ category: 'Transport', item: '', estimated: '', actual: '', currency: 'PLN', note: '' });
    setIsAddFormOpen(false);
  };

  const updateAmount = (row, field, value) => {
    const num = Number(value);
    if (Number.isNaN(num) || num === row[field]) return;
    onUpdate({ ...row, [field]: num });
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setIsAddFormOpen((open) => !open)}
          className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#0047A0] text-white shadow-sm hover:bg-[#003880] active:bg-[#002e6b]"
          title={isAddFormOpen ? 'Zamknij formularz budżetu' : 'Dodaj pozycję budżetu'}
          aria-label={isAddFormOpen ? 'Zamknij formularz budżetu' : 'Dodaj pozycję budżetu'}
          aria-expanded={isAddFormOpen}
        >
          {isAddFormOpen ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3">
        <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-xs sm:p-4">
          <p className="text-xs font-medium text-slate-500">Suma planowana</p>
          <p className="mt-1 text-lg font-bold text-slate-800 sm:text-2xl">{totalEstimated.toLocaleString('pl-PL')} PLN</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-xs sm:p-4">
          <p className="text-xs font-medium text-slate-500">Suma wydana</p>
          <p className="mt-1 text-lg font-bold text-[#0047A0] sm:text-2xl">{totalActual.toLocaleString('pl-PL')} PLN</p>
        </div>
        <div className="col-span-2 rounded-xl border border-slate-200 bg-white p-3 shadow-xs sm:col-span-1 sm:p-4">
          <p className="text-xs font-medium text-slate-500">Pozostało</p>
          <p className={`mt-1 text-lg font-bold sm:text-2xl ${remaining >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
            {remaining.toLocaleString('pl-PL')} PLN
          </p>
        </div>
      </div>

      {hasKrwItems && (
        <p className="text-xs text-slate-500">
          Pozycje w KRW przeliczane automatycznie po kursie 1 PLN = {krwPerPln.toLocaleString('pl-PL', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} KRW.
        </p>
      )}

      {isAddFormOpen && (
      <form onSubmit={handleAdd} className="grid grid-cols-2 gap-2 rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs sm:grid-cols-12 sm:p-4">
        <input
          type="text"
          value={form.category}
          onChange={(e) => setForm({ ...form, category: e.target.value })}
          placeholder="Kategoria"
          className="col-span-2 rounded-lg border border-slate-300 px-3 py-2 text-base sm:col-span-2 sm:text-sm"
        />
        <input
          type="text"
          value={form.item}
          onChange={(e) => setForm({ ...form, item: e.target.value })}
          placeholder="Element (np. Loty)"
          className="col-span-2 rounded-lg border border-slate-300 px-3 py-2 text-base sm:col-span-3 sm:text-sm"
        />
        <input
          type="number"
          inputMode="decimal"
          value={form.estimated}
          onChange={(e) => setForm({ ...form, estimated: e.target.value })}
          placeholder="Plan"
          className="col-span-1 rounded-lg border border-slate-300 px-3 py-2 text-base sm:col-span-2 sm:text-sm"
        />
        <input
          type="number"
          inputMode="decimal"
          value={form.actual}
          onChange={(e) => setForm({ ...form, actual: e.target.value })}
          placeholder="Wydane"
          className="col-span-1 rounded-lg border border-slate-300 px-3 py-2 text-base sm:col-span-2 sm:text-sm"
        />
        <select
          aria-label="Waluta"
          value={form.currency}
          onChange={(e) => setForm({ ...form, currency: e.target.value })}
          className="col-span-1 rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-base sm:col-span-1 sm:text-sm"
        >
          <option value="PLN">PLN</option>
          <option value="KRW">KRW</option>
        </select>
        <input
          type="text"
          value={form.note}
          onChange={(e) => setForm({ ...form, note: e.target.value })}
          placeholder="Notatka"
          className="col-span-1 rounded-lg border border-slate-300 px-3 py-2 text-base sm:col-span-1 sm:text-sm"
        />
        <button
          type="submit"
          className="col-span-2 inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg bg-[#0047A0] px-3 py-2 text-sm font-medium text-white hover:bg-[#003880] active:bg-[#002e6b] sm:col-span-1 sm:min-h-0"
          title="Dodaj pozycję"
        >
          <Plus className="h-4 w-4" />
          <span className="sm:hidden">Dodaj pozycję</span>
        </button>
      </form>
      )}

      {/* Widok mobilny (karty zamiast szerokiej tabeli) */}
      <div className="space-y-3 md:hidden">
        {items.map((row) => (
          <div key={row.id} className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <span className="inline-block rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                  {row.category}
                </span>
                <p className="mt-1 break-words text-sm font-semibold text-slate-800">{row.item}</p>
              </div>
              <button
                onClick={() => onDelete(row.id)}
                className="inline-flex min-h-[36px] min-w-[36px] shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 active:bg-rose-50"
                title="Usuń"
                aria-label="Usuń pozycję"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <label className="block">
                <span className="mb-1 block text-[11px] font-medium uppercase tracking-wide text-slate-400">
                  Estymacja ({row.currency})
                </span>
                <input
                  type="number"
                  inputMode="decimal"
                  defaultValue={row.estimated}
                  onBlur={(e) => updateAmount(row, 'estimated', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-base text-slate-800 focus:border-[#0047A0] focus:outline-none"
                />
                {row.currency === 'KRW' && (
                  <span className="mt-0.5 block text-[11px] text-slate-400">
                    ≈ {Math.round(toPln(row.estimated, 'KRW', krwPerPln)).toLocaleString('pl-PL')} PLN
                  </span>
                )}
              </label>
              <label className="block">
                <span className="mb-1 block text-[11px] font-medium uppercase tracking-wide text-slate-400">
                  Wydane ({row.currency})
                </span>
                <input
                  type="number"
                  inputMode="decimal"
                  defaultValue={row.actual}
                  onBlur={(e) => updateAmount(row, 'actual', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-base text-slate-800 focus:border-[#0047A0] focus:outline-none"
                />
                {row.currency === 'KRW' && (
                  <span className="mt-0.5 block text-[11px] text-slate-400">
                    ≈ {Math.round(toPln(row.actual, 'KRW', krwPerPln)).toLocaleString('pl-PL')} PLN
                  </span>
                )}
              </label>
            </div>

            {row.note && (
              <p className="mt-2.5 border-t border-slate-100 pt-2 text-xs text-slate-500">
                {row.note}
              </p>
            )}
          </div>
        ))}
        {items.length === 0 && (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-400">
            Brak pozycji w budżecie
          </div>
        )}
      </div>

      {/* Widok desktopowy (tabela) */}
      <div className="hidden overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-xs md:block">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Kategoria</th>
              <th className="px-4 py-3">Element</th>
              <th className="px-4 py-3">Estymacja</th>
              <th className="px-4 py-3">Wydane</th>
              <th className="px-4 py-3">Waluta</th>
              <th className="px-4 py-3">Notatka</th>
              <th className="px-4 py-3 text-right">Akcje</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((row) => (
              <tr key={row.id} className="hover:bg-slate-50">
                <td className="px-4 py-2.5 text-slate-500">{row.category}</td>
                <td className="px-4 py-2.5 font-medium text-slate-800">{row.item}</td>
                <td className="px-4 py-2.5">
                  <input
                    type="number"
                    defaultValue={row.estimated}
                    onBlur={(e) => updateAmount(row, 'estimated', e.target.value)}
                    className="w-24 rounded border border-slate-200 px-2 py-1 text-sm focus:border-[#0047A0] focus:outline-none"
                  />
                  {row.currency === 'KRW' && (
                    <span className="block text-[11px] text-slate-400">
                      ≈ {Math.round(toPln(row.estimated, 'KRW', krwPerPln)).toLocaleString('pl-PL')} PLN
                    </span>
                  )}
                </td>
                <td className="px-4 py-2.5">
                  <input
                    type="number"
                    defaultValue={row.actual}
                    onBlur={(e) => updateAmount(row, 'actual', e.target.value)}
                    className="w-24 rounded border border-slate-200 px-2 py-1 text-sm focus:border-[#0047A0] focus:outline-none"
                  />
                  {row.currency === 'KRW' && (
                    <span className="block text-[11px] text-slate-400">
                      ≈ {Math.round(toPln(row.actual, 'KRW', krwPerPln)).toLocaleString('pl-PL')} PLN
                    </span>
                  )}
                </td>
                <td className="px-4 py-2.5 text-slate-500">{row.currency}</td>
                <td className="px-4 py-2.5 text-slate-500">{row.note}</td>
                <td className="px-4 py-2.5 text-right">
                  <button
                    onClick={() => onDelete(row.id)}
                    className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    title="Usuń"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-6 text-center text-slate-400">
                  Brak pozycji w budżecie
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
