import { useState } from 'react';
import { CheckCircle2, Circle, Compass, Plus, Trash2 } from 'lucide-react';
import type { ActivityItem, Person } from '../types/trip';
import { formatEuro } from '../utils/calculations';
import { generateId } from '../utils/storage';

interface ActivitiesPanelProps {
  items: ActivityItem[];
  people: Person[];
  onChange: (items: ActivityItem[]) => void;
}

export function ActivitiesPanel({ items, people, onChange }: ActivitiesPanelProps) {
  const [title, setTitle] = useState('');
  const [cost, setCost] = useState('');
  const [day, setDay] = useState('');
  const [paidById, setPaidById] = useState(people[0]?.id ?? '');
  const [notes, setNotes] = useState('');

  const total = items.reduce((acc, i) => acc + i.cost, 0);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const num = cost === '' ? 0 : Number(cost);
    if (!title.trim() || Number.isNaN(num) || num < 0) return;
    const next: ActivityItem = {
      id: generateId(),
      title: title.trim(),
      cost: num,
      day: day.trim() || undefined,
      done: false,
      paidById: paidById || people[0]?.id || '',
      notes: notes.trim() || undefined,
    };
    onChange([...items, next]);
    setTitle('');
    setCost('');
    setDay('');
    setNotes('');
  };

  const toggleDone = (id: string) => {
    onChange(items.map((i) => (i.id === id ? { ...i, done: !i.done } : i)));
  };

  const getPerson = (id: string) => people.find((p) => p.id === id);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      <form
        onSubmit={handleAdd}
        className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3 h-fit"
      >
        <h2 className="text-sm font-bold flex items-center gap-1.5">
          <Compass className="w-4 h-4 text-emerald-500" />
          Añadir plan
        </h2>

        <input
          type="text"
          required
          placeholder="Actividad (ej: Kayak, museo...) *"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
        />

        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min="0"
            step="0.01"
            placeholder="Coste € (0 gratis)"
            value={cost}
            onChange={(e) => setCost(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono-num text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
          <input
            type="text"
            placeholder="Día (ej: Día 2)"
            value={day}
            onChange={(e) => setDay(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <select
            value={paidById || people[0]?.id || ''}
            onChange={(e) => setPaidById(e.target.value)}
            aria-label="Pagado por"
            className="w-full px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs focus:outline-none focus:ring-2 focus:ring-sky-500"
          >
            {people.map((p) => (
              <option key={p.id} value={p.id}>
                Pagó: {p.name}
              </option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Nota (opcional)"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
        </div>

        <button
          type="submit"
          className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          Añadir
        </button>
      </form>

      <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Actividades ({items.length})
          </h3>
          <span className="font-mono-num text-sm font-bold text-emerald-600 dark:text-emerald-400">
            {formatEuro(total)}
          </span>
        </div>

        {items.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400 text-center py-6">
            Sin actividades todavía.
          </p>
        ) : (
          <div className="space-y-2">
            {items.map((item) => {
              const payer = getPerson(item.paidById);
              return (
                <div
                  key={item.id}
                  className={`flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-lg border transition-colors ${
                    item.done
                      ? 'border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/40 dark:bg-emerald-950/20'
                      : 'border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40'
                  }`}
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <button
                      type="button"
                      onClick={() => toggleDone(item.id)}
                      className="mt-0.5 text-slate-400 hover:text-emerald-500 transition-colors cursor-pointer"
                    >
                      {item.done ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      ) : (
                        <Circle className="w-4 h-4" />
                      )}
                    </button>
                    <div className="min-w-0">
                      <div
                        className={`font-semibold text-xs sm:text-sm ${
                          item.done ? 'line-through text-slate-400' : ''
                        }`}
                      >
                        {item.title}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-1.5">
                        {item.day && (
                          <span className="px-1.5 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800 font-medium">
                            {item.day}
                          </span>
                        )}
                        {item.cost > 0 && payer && <span>{payer.name}</span>}
                        {item.notes && <span className="truncate">· {item.notes}</span>}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="font-mono-num font-bold text-xs sm:text-sm">
                      {item.cost > 0 ? formatEuro(item.cost) : 'Gratis'}
                    </span>
                    <button
                      onClick={() => onChange(items.filter((i) => i.id !== item.id))}
                      className="p-1 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/60 transition-colors cursor-pointer"
                      title="Eliminar"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
