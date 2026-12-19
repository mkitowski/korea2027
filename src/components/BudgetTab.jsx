import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';

export default function BudgetTab({ items, onCreate, onUpdate, onDelete }) {
  const [form, setForm] = useState({
    category: 'Transport',
    item: '',
    estimated: '',
    actual: '',
    currency: 'PLN',
    note: '',
  });

  const totalEstimated = items.reduce((sum, i) => sum + (Number(i.estimated) || 0), 0);
  const totalActual = items.reduce((sum, i) => sum + (Number(i.actual) || 0), 0);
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
      currency: form.currency.trim() || 'PLN',
      note: form.note.trim(),
    });
    setForm({ category: 'Transport', item: '', estimated: '', actual: '', currency: 'PLN', note: '' });
  };

  const updateAmount = (row, field, value) => {
    const num = Number(value);
    if (Number.isNaN(num) || num === row[field]) return;
    onUpdate({ ...row, [field]: num });
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Suma planowana</p>
          <p className="mt-1 text-2xl font-bold text-slate-800">{totalEstimated.toLocaleString('pl-PL')} PLN</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Suma wydana</p>
          <p className="mt-1 text-2xl font-bold text-[#0047A0]">{totalActual.toLocaleString('pl-PL')} PLN</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Pozostało</p>
          <p className={`mt-1 text-2xl font-bold ${remaining >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
            {remaining.toLocaleString('pl-PL')} PLN
          </p>
        </div>
      </div>

      <form onSubmit={handleAdd} className="grid gap-2 rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:grid-cols-12">
        <input
          type="text"
          value={form.category}
          onChange={(e) => setForm({ ...form, category: e.target.value })}
          placeholder="Kategoria"
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm sm:col-span-2"
        />
        <input
          type="text"
          value={form.item}
          onChange={(e) => setForm({ ...form, item: e.target.value })}
          placeholder="Element (np. Loty)"
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm sm:col-span-3"
        />
        <input
          type="number"
          value={form.estimated}
          onChange={(e) => setForm({ ...form, estimated: e.target.value })}
          placeholder="Plan"
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm sm:col-span-2"
        />
        <input
          type="number"
          value={form.actual}
          onChange={(e) => setForm({ ...form, actual: e.target.value })}
          placeholder="Wydane"
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm sm:col-span-2"
        />
        <input
          type="text"
          value={form.note}
          onChange={(e) => setForm({ ...form, note: e.target.value })}
          placeholder="Notatka"
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm sm:col-span-2"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center rounded-lg bg-[#0047A0] px-3 py-2 text-sm font-medium text-white hover:bg-[#003880] sm:col-span-1"
          title="Dodaj pozycję"
        >
          <Plus className="h-4 w-4" />
        </button>
      </form>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-xs">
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
                </td>
                <td className="px-4 py-2.5">
                  <input
                    type="number"
                    defaultValue={row.actual}
                    onBlur={(e) => updateAmount(row, 'actual', e.target.value)}
                    className="w-24 rounded border border-slate-200 px-2 py-1 text-sm focus:border-[#0047A0] focus:outline-none"
                  />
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
