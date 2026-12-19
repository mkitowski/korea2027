import { useState } from 'react';
import { Check, Pencil, Plus, Trash2, X } from 'lucide-react';

const CATEGORIES = ['Dokumenty', 'Elektronika', 'Ubrania', 'Inne'];

export default function PackingTab({ items, onCreate, onUpdate, onDelete }) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Dokumenty');
  const [editingId, setEditingId] = useState(null);
  const [editDraft, setEditDraft] = useState({ name: '', category: 'Dokumenty' });

  const packedCount = items.filter((i) => i.packed).length;
  const totalCount = items.length;
  const pct = totalCount ? Math.round((packedCount / totalCount) * 100) : 0;

  const handleAdd = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    onCreate({ id: crypto.randomUUID(), name: name.trim(), category, packed: false });
    setName('');
  };

  const startEdit = (item) => {
    setEditingId(item.id);
    setEditDraft({ name: item.name, category: item.category });
  };

  const saveEdit = (item) => {
    if (!editDraft.name.trim()) return;
    onUpdate({ ...item, name: editDraft.name.trim(), category: editDraft.category });
    setEditingId(null);
  };

  const grouped = CATEGORIES.map((cat) => ({
    cat,
    list: items.filter((i) => i.category === cat),
  }));
  const extra = items.filter((i) => !CATEGORIES.includes(i.category));
  if (extra.length) grouped.push({ cat: 'Pozostałe', list: extra });

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="mb-2 flex items-center justify-between text-sm font-medium">
          <span className="text-slate-700">Postęp pakowania</span>
          <span className="text-[#0047A0]">
            Spakowano {packedCount} z {totalCount} ({pct}%)
          </span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#CD2E3A] to-[#0047A0] transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      <form onSubmit={handleAdd} className="flex flex-col gap-2 sm:flex-row">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Dodaj rzecz do spakowania..."
          className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#0047A0] focus:outline-none"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#0047A0] focus:outline-none"
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#0047A0] px-4 py-2 text-sm font-medium text-white hover:bg-[#003880]"
        >
          <Plus className="h-4 w-4" /> Dodaj
        </button>
      </form>

      <div className="grid gap-4 md:grid-cols-2">
        {grouped.map(({ cat, list }) => (
          <div key={cat} className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-semibold text-slate-800">{cat}</h3>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                {list.filter((i) => i.packed).length}/{list.length}
              </span>
            </div>
            {list.length === 0 ? (
              <p className="text-sm text-slate-400">Brak pozycji</p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {list.map((item) => (
                  <li key={item.id} className="flex items-center justify-between gap-2 py-2">
                    {editingId === item.id ? (
                      <div className="flex flex-1 flex-wrap items-center gap-2">
                        <input
                          type="text"
                          value={editDraft.name}
                          onChange={(e) => setEditDraft({ ...editDraft, name: e.target.value })}
                          className="min-w-0 flex-1 rounded border border-slate-300 px-2 py-1 text-sm"
                        />
                        <select
                          value={editDraft.category}
                          onChange={(e) => setEditDraft({ ...editDraft, category: e.target.value })}
                          className="rounded border border-slate-300 px-2 py-1 text-sm"
                        >
                          {CATEGORIES.map((c) => (
                            <option key={c} value={c}>{c}</option>
                          ))}
                        </select>
                        <button onClick={() => saveEdit(item)} className="text-emerald-600 hover:text-emerald-700" title="Zapisz">
                          <Check className="h-4 w-4" />
                        </button>
                        <button onClick={() => setEditingId(null)} className="text-slate-400 hover:text-slate-600" title="Anuluj">
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ) : (
                      <>
                        <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5">
                          <input
                            type="checkbox"
                            checked={item.packed}
                            onChange={() => onUpdate({ ...item, packed: !item.packed })}
                            className="h-4 w-4 rounded border-slate-300 text-[#0047A0] focus:ring-[#0047A0]"
                          />
                          <span className={`truncate text-sm ${item.packed ? 'text-slate-400 line-through' : 'text-slate-700'}`}>
                            {item.name}
                          </span>
                        </label>
                        <div className="flex items-center gap-1.5">
                          <button onClick={() => startEdit(item)} className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600" title="Edytuj">
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button onClick={() => onDelete(item.id)} className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600" title="Usuń">
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
