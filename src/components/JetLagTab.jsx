import { useState } from 'react';
import { Check, Clock, Moon, Pencil, Plane, Plus, Sun, Trash2, X } from 'lucide-react';

const STAGES = [
  {
    id: 'Przed wylotem',
    subtitle: 'Stopniowe przesuwanie snu i ekspozycji na światło (PL)',
    Icon: Moon,
    badge: 'bg-indigo-50 text-indigo-700',
  },
  {
    id: 'W trakcie lotu',
    subtitle: 'Gdańsk → Helsinki → Seul: kiedy spać, a kiedy być aktywnym',
    Icon: Plane,
    badge: 'bg-sky-50 text-sky-700',
  },
  {
    id: 'Pierwsze dni w Seulu',
    subtitle: 'Pierwsze 1–2 dni: światło słoneczne, kofeina i brak długich drzemek',
    Icon: Sun,
    badge: 'bg-amber-50 text-amber-800',
  },
];

export default function JetLagTab({ items = [], onCreate, onUpdate, onDelete }) {
  const [isAddFormOpen, setIsAddFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState({});
  const [form, setForm] = useState({
    stage: 'Przed wylotem',
    dayLabel: '',
    timeWindow: '',
    action: '',
    notes: '',
  });

  const doneCount = items.filter((i) => i.done).length;
  const totalCount = items.length;
  const pct = totalCount ? Math.round((doneCount / totalCount) * 100) : 0;

  const handleAdd = (e) => {
    e.preventDefault();
    if (!form.action.trim()) return;
    onCreate({
      id: crypto.randomUUID(),
      stage: form.stage,
      dayLabel: form.dayLabel.trim() || 'Krok',
      timeWindow: form.timeWindow.trim(),
      action: form.action.trim(),
      notes: form.notes.trim(),
      done: false,
    });
    setForm({
      stage: form.stage,
      dayLabel: '',
      timeWindow: '',
      action: '',
      notes: '',
    });
    setIsAddFormOpen(false);
  };

  const startEdit = (item) => {
    setEditingId(item.id);
    setDraft({ ...item });
  };

  const saveEdit = () => {
    if (!draft.action?.trim()) return;
    onUpdate({
      ...draft,
      dayLabel: (draft.dayLabel || '').trim(),
      timeWindow: (draft.timeWindow || '').trim(),
      action: draft.action.trim(),
      notes: (draft.notes || '').trim(),
    });
    setEditingId(null);
  };

  const stageIds = STAGES.map((s) => s.id);
  const grouped = STAGES.map((stage) => ({
    ...stage,
    list: items.filter((i) => i.stage === stage.id),
  }));
  const extra = items.filter((i) => !stageIds.includes(i.stage));
  if (extra.length) {
    grouped.push({
      id: 'Inne',
      subtitle: 'Dodatkowe kroki z arkusza',
      Icon: Clock,
      badge: 'bg-slate-100 text-slate-700',
      list: extra,
    });
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs sm:p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-sm font-medium">
          <div>
            <span className="text-slate-700">Adaptacja do jet lagu (+8h w lutym)</span>
            <p className="text-xs font-normal text-slate-500">
              Seul wyprzedza Polskę o 8 godzin (CET +8h = KST). Dane edytowalne w zakładce JetLag.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[#0047A0]">
              Wykonano {doneCount} z {totalCount} ({pct}%)
            </span>
            <button
              type="button"
              onClick={() => setIsAddFormOpen((open) => !open)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#0047A0] text-white shadow-sm hover:bg-[#003880] active:bg-[#002e6b]"
              title={isAddFormOpen ? 'Zamknij formularz kroku' : 'Dodaj krok jet lag'}
              aria-label={isAddFormOpen ? 'Zamknij formularz kroku' : 'Dodaj krok jet lag'}
              aria-expanded={isAddFormOpen}
            >
              {isAddFormOpen ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            </button>
          </div>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#CD2E3A] to-[#0047A0] transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {isAddFormOpen && (
        <form onSubmit={handleAdd} className="grid grid-cols-2 gap-2 rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs sm:grid-cols-12 sm:p-4">
          <select
            value={form.stage}
            onChange={(e) => setForm({ ...form, stage: e.target.value })}
            aria-label="Etap"
            className="col-span-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-base sm:col-span-4 sm:text-sm"
          >
            {STAGES.map((s) => (
              <option key={s.id} value={s.id}>{s.id}</option>
            ))}
          </select>
          <input
            type="text"
            value={form.dayLabel}
            onChange={(e) => setForm({ ...form, dayLabel: e.target.value })}
            placeholder="Dzień / odcinek (np. D-2, HEL → ICN)"
            className="rounded-lg border border-slate-300 px-3 py-2 text-base sm:col-span-4 sm:text-sm"
          />
          <input
            type="text"
            value={form.timeWindow}
            onChange={(e) => setForm({ ...form, timeWindow: e.target.value })}
            placeholder="Godziny (np. 21:00–05:00 PL)"
            className="rounded-lg border border-slate-300 px-3 py-2 text-base sm:col-span-4 sm:text-sm"
          />
          <input
            type="text"
            value={form.action}
            onChange={(e) => setForm({ ...form, action: e.target.value })}
            placeholder="Zalecana czynność..."
            className="col-span-2 rounded-lg border border-slate-300 px-3 py-2 text-base sm:col-span-5 sm:text-sm"
          />
          <input
            type="text"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            placeholder="Wskazówki (światło, kofeina, drzemki)..."
            className="col-span-2 rounded-lg border border-slate-300 px-3 py-2 text-base sm:col-span-5 sm:text-sm"
          />
          <button
            type="submit"
            className="col-span-2 inline-flex min-h-[44px] items-center justify-center gap-1 rounded-lg bg-[#0047A0] px-4 py-2 text-sm font-medium text-white hover:bg-[#003880] sm:col-span-2 sm:min-h-0"
          >
            <Plus className="h-4 w-4" /> Dodaj
          </button>
        </form>
      )}

      <div className="space-y-4">
        {grouped.map(({ id, subtitle, Icon, badge, list }) => (
          <section key={id} className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs sm:p-4">
            <div className="mb-3 flex items-start justify-between gap-2 border-b border-slate-100 pb-2.5">
              <div className="flex items-start gap-2.5">
                <span className={`mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${badge}`}>
                  <Icon className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="text-base font-bold text-slate-900">{id}</h3>
                  <p className="text-xs text-slate-500">{subtitle}</p>
                </div>
              </div>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                {list.filter((i) => i.done).length}/{list.length}
              </span>
            </div>

            {list.length === 0 ? (
              <p className="text-sm text-slate-400">Brak kroków w tym etapie.</p>
            ) : (
              <ul className="space-y-2">
                {list.map((item) => (
                  <li key={item.id}>
                    {editingId === item.id ? (
                      <div className="grid grid-cols-2 gap-2 rounded-lg border border-slate-200 bg-slate-50 p-2.5 sm:grid-cols-12">
                        <select
                          value={draft.stage || 'Przed wylotem'}
                          onChange={(e) => setDraft({ ...draft, stage: e.target.value })}
                          className="col-span-2 rounded border border-slate-300 bg-white px-2 py-1.5 text-sm sm:col-span-4"
                        >
                          {STAGES.map((s) => (
                            <option key={s.id} value={s.id}>{s.id}</option>
                          ))}
                        </select>
                        <input
                          type="text"
                          value={draft.dayLabel || ''}
                          onChange={(e) => setDraft({ ...draft, dayLabel: e.target.value })}
                          placeholder="Dzień / odcinek"
                          className="rounded border border-slate-300 bg-white px-2 py-1.5 text-sm sm:col-span-4"
                        />
                        <input
                          type="text"
                          value={draft.timeWindow || ''}
                          onChange={(e) => setDraft({ ...draft, timeWindow: e.target.value })}
                          placeholder="Godziny"
                          className="rounded border border-slate-300 bg-white px-2 py-1.5 text-sm sm:col-span-4"
                        />
                        <input
                          type="text"
                          value={draft.action || ''}
                          onChange={(e) => setDraft({ ...draft, action: e.target.value })}
                          placeholder="Czynność"
                          className="col-span-2 rounded border border-slate-300 bg-white px-2 py-1.5 text-sm sm:col-span-5"
                        />
                        <input
                          type="text"
                          value={draft.notes || ''}
                          onChange={(e) => setDraft({ ...draft, notes: e.target.value })}
                          placeholder="Notatki"
                          className="col-span-2 rounded border border-slate-300 bg-white px-2 py-1.5 text-sm sm:col-span-5"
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
                        item.done ? 'border-slate-100 bg-slate-50/70' : 'border-slate-200/80 bg-white'
                      }`}>
                        <div className="flex min-w-0 flex-1 items-start gap-2.5">
                          <button
                            type="button"
                            onClick={() => onUpdate({ ...item, done: !item.done })}
                            aria-label={item.done ? `Oznacz jako niewykonane: ${item.action}` : `Oznacz jako wykonane: ${item.action}`}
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
                              {item.dayLabel && (
                                <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                                  {item.dayLabel}
                                </span>
                              )}
                              {item.timeWindow && (
                                <span className="inline-flex items-center gap-1 font-mono text-xs font-medium text-[#0047A0]">
                                  <Clock className="h-3 w-3" />
                                  {item.timeWindow}
                                </span>
                              )}
                            </div>
                            <p className={`mt-1 text-sm font-semibold ${
                              item.done ? 'text-slate-400 line-through' : 'text-slate-900'
                            }`}>
                              {item.action}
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
                            aria-label={`Edytuj ${item.action}`}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDelete(item.id)}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                            aria-label={`Usuń ${item.action}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
