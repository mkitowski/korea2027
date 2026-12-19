import { useState } from 'react';
import { Calendar, Check, Clock, Pencil, Plus, Trash2, X } from 'lucide-react';

const STATUSES = ['Do zrobienia', 'W toku', 'Gotowe'];

const STATUS_STYLE = {
  'Do zrobienia': 'bg-slate-100 text-slate-700',
  'W toku': 'bg-amber-100 text-amber-800',
  'Gotowe': 'bg-emerald-100 text-emerald-800',
};

function getTodayIso() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function parseIsoUtc(iso) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
  if (!match) return null;
  return Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
}

function diffDays(fromIso, toIso) {
  const a = parseIsoUtc(fromIso);
  const b = parseIsoUtc(toIso);
  if (a === null || b === null) return null;
  return Math.round((b - a) / 86400000);
}

function formatRelativeDays(days) {
  if (days === null) return '';
  if (days === 0) return 'dzisiaj';
  if (days === 1) return 'jutro';
  if (days > 1) return `za ${days} dni`;
  if (days === -1) return 'wczoraj';
  return `${Math.abs(days)} dni temu`;
}

function formatDisplayDate(iso) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
  if (!match) return iso || 'Brak daty';
  return `${match[3]}.${match[2]}.${match[1]}`;
}

export default function TimelineTab({ items, onCreate, onUpdate, onDelete }) {
  const [form, setForm] = useState({ date: '', task: '', category: 'Logistyka', status: 'Do zrobienia' });
  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState({});

  const todayIso = getTodayIso();
  const sorted = [...items].sort((a, b) => (a.date || '').localeCompare(b.date || ''));
  const nextItem = sorted.find((item) => (item.date || '') >= todayIso && item.status !== 'Gotowe')
    || sorted.find((item) => (item.date || '') >= todayIso);
  const daysToNext = nextItem ? diffDays(todayIso, nextItem.date) : null;

  const insertIndex = sorted.findIndex((item) => (item.date || '') >= todayIso);
  const timelineEntries = [];
  sorted.forEach((item, idx) => {
    if (idx === insertIndex) {
      timelineEntries.push({ type: 'now', id: '__now__' });
    }
    timelineEntries.push({ type: 'item', item });
  });
  if (insertIndex === -1) {
    timelineEntries.push({ type: 'now', id: '__now__' });
  }

  const handleAdd = (e) => {
    e.preventDefault();
    if (!form.task.trim()) return;
    onCreate({
      id: crypto.randomUUID(),
      date: form.date || new Date().toISOString().slice(0, 10),
      task: form.task.trim(),
      category: form.category.trim() || 'Inne',
      status: form.status,
    });
    setForm({ date: '', task: '', category: 'Logistyka', status: 'Do zrobienia' });
  };

  const startEdit = (item) => {
    setEditingId(item.id);
    setDraft({ ...item });
  };

  const saveEdit = () => {
    if (!draft.task?.trim()) return;
    onUpdate({ ...draft, task: draft.task.trim() });
    setEditingId(null);
  };

  return (
    <div className="space-y-5">
      <form onSubmit={handleAdd} className="grid gap-2 rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:grid-cols-12">
        <input
          type="date"
          value={form.date}
          onChange={(e) => setForm({ ...form, date: e.target.value })}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm sm:col-span-3"
        />
        <input
          type="text"
          value={form.task}
          onChange={(e) => setForm({ ...form, task: e.target.value })}
          placeholder="Zadanie przed wyjazdem..."
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm sm:col-span-4"
        />
        <input
          type="text"
          value={form.category}
          onChange={(e) => setForm({ ...form, category: e.target.value })}
          placeholder="Kategoria"
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm sm:col-span-2"
        />
        <select
          value={form.status}
          onChange={(e) => setForm({ ...form, status: e.target.value })}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm sm:col-span-2"
        >
          {STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1 rounded-lg bg-[#0047A0] px-3 py-2 text-sm font-medium text-white hover:bg-[#003880] sm:col-span-1"
          title="Dodaj"
        >
          <Plus className="h-4 w-4" />
        </button>
      </form>

      <div className="relative pl-8">
        <div
          aria-hidden="true"
          className="absolute bottom-3 left-3 top-3 w-0.5 -translate-x-1/2 bg-gradient-to-b from-slate-200 via-[#0047A0]/35 to-slate-200"
        />

        <div className="space-y-4">
          {timelineEntries.map((entry) => {
            if (entry.type === 'now') {
              return (
                <div key={entry.id} className="relative flex items-center py-1">
                  <span
                    aria-hidden="true"
                    className="absolute -left-5 flex h-4 w-4 -translate-x-1/2 items-center justify-center rounded-full bg-[#CD2E3A]/20"
                  >
                    <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-[#CD2E3A]" />
                  </span>
                  <div className="flex w-full flex-wrap items-center justify-between gap-2 rounded-xl border border-[#CD2E3A]/30 bg-[#CD2E3A]/5 px-3.5 py-2">
                    <div className="flex items-center gap-2">
                      <Clock className="h-3.5 w-3.5 text-[#CD2E3A]" />
                      <span className="text-xs font-bold uppercase tracking-wide text-[#CD2E3A]">
                        Tu jesteśmy
                      </span>
                      <span className="text-xs font-medium text-slate-600">
                        Dzisiaj · {formatDisplayDate(todayIso)}
                      </span>
                    </div>
                    <span className="text-xs font-medium text-slate-700">
                      {nextItem && daysToNext !== null
                        ? `Kolejny punkt: ${formatRelativeDays(daysToNext)}`
                        : 'Wszystkie zaplanowane punkty za Tobą'}
                    </span>
                  </div>
                </div>
              );
            }

            const { item } = entry;
            const days = diffDays(todayIso, item.date);
            const rel = formatRelativeDays(days);
            const isNext = nextItem?.id === item.id;
            const isDone = item.status === 'Gotowe';
            const isPast = days !== null && days < 0;

            let dotClass = 'border-2 border-[#0047A0] bg-white';
            if (isDone) {
              dotClass = 'bg-emerald-500 border-2 border-emerald-500';
            } else if (isNext) {
              dotClass = 'bg-[#0047A0] border-2 border-[#0047A0] ring-4 ring-[#0047A0]/15';
            } else if (isPast) {
              dotClass = 'bg-amber-400 border-2 border-amber-500';
            }

            return (
              <div key={item.id} className="relative">
                <span
                  aria-hidden="true"
                  className={`absolute -left-5 top-5 flex h-4 w-4 -translate-x-1/2 items-center justify-center rounded-full ${dotClass}`}
                >
                  {isDone && <Check className="h-2.5 w-2.5 text-white" />}
                </span>

                <div
                  className={`rounded-xl border bg-white p-4 shadow-xs transition ${
                    isNext ? 'border-[#0047A0]/40 ring-1 ring-[#0047A0]/10' : 'border-slate-200'
                  }`}
                >
                  {editingId === item.id ? (
                    <div className="grid gap-2 sm:grid-cols-12 sm:items-center">
                      <input
                        type="date"
                        value={draft.date || ''}
                        onChange={(e) => setDraft({ ...draft, date: e.target.value })}
                        className="rounded border border-slate-300 px-2 py-1 text-sm sm:col-span-3"
                      />
                      <input
                        type="text"
                        value={draft.task || ''}
                        onChange={(e) => setDraft({ ...draft, task: e.target.value })}
                        className="rounded border border-slate-300 px-2 py-1 text-sm sm:col-span-4"
                      />
                      <input
                        type="text"
                        value={draft.category || ''}
                        onChange={(e) => setDraft({ ...draft, category: e.target.value })}
                        className="rounded border border-slate-300 px-2 py-1 text-sm sm:col-span-2"
                      />
                      <select
                        value={draft.status}
                        onChange={(e) => setDraft({ ...draft, status: e.target.value })}
                        className="rounded border border-slate-300 px-2 py-1 text-sm sm:col-span-2"
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                      <div className="flex justify-end gap-2 sm:col-span-1">
                        <button onClick={saveEdit} className="text-emerald-600 hover:text-emerald-700"><Check className="h-4 w-4" /></button>
                        <button onClick={() => setEditingId(null)} className="text-slate-400 hover:text-slate-600"><X className="h-4 w-4" /></button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-start gap-3">
                        <div className="mt-0.5 flex flex-col gap-1">
                          <div className="flex items-center gap-1.5 rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600">
                            <Calendar className="h-3.5 w-3.5" />
                            {formatDisplayDate(item.date)}
                          </div>
                          {rel && (
                            <span
                              className={`text-center text-[11px] font-medium ${
                                isNext
                                  ? 'text-[#0047A0]'
                                  : isPast && !isDone
                                    ? 'text-amber-600'
                                    : 'text-slate-400'
                              }`}
                            >
                              {rel}
                            </span>
                          )}
                        </div>
                        <div>
                          <p className={`text-sm font-medium ${isDone ? 'text-slate-400 line-through' : 'text-slate-800'}`}>
                            {item.task}
                          </p>
                          <div className="mt-0.5 flex items-center gap-2">
                            <span className="text-xs text-slate-500">{item.category}</span>
                            {isNext && (
                              <span className="rounded bg-[#0047A0]/10 px-1.5 py-0.5 text-[10px] font-semibold text-[#0047A0]">
                                Następny
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center justify-between gap-2 sm:justify-end">
                        <select
                          value={item.status}
                          onChange={(e) => onUpdate({ ...item, status: e.target.value })}
                          className={`rounded-full px-3 py-1 text-xs font-medium focus:outline-none ${STATUS_STYLE[item.status] || STATUS_STYLE['Do zrobienia']}`}
                        >
                          {STATUSES.map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                        <button onClick={() => startEdit(item)} className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600" title="Edytuj">
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button onClick={() => onDelete(item.id)} className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600" title="Usuń">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
          {sorted.length === 0 && (
            <p className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-400">
              Brak zadań na osi czasu
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
