import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type { Person, StayItem } from '../types/trip';
import { formatEuro } from '../utils/calculations';
import { generateId } from '../utils/storage';

interface StayPanelProps {
  items: StayItem[];
  people: Person[];
  onChange: (items: StayItem[]) => void;
}

export function StayPanel({ items, people, onChange }: StayPanelProps) {
  const [name, setName] = useState('');
  const [nights, setNights] = useState('2');
  const [pricePerNight, setPricePerNight] = useState('');
  const [paidById, setPaidById] = useState(people[0]?.id ?? '');
  const [notes, setNotes] = useState('');

  const total = items.reduce((acc, i) => acc + i.nights * i.pricePerNight, 0);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const n = Math.max(1, Number(nights) || 1);
    const p = Number(pricePerNight);
    if (!name.trim() || Number.isNaN(p) || p < 0) return;

    const next: StayItem = {
      id: generateId(),
      name: name.trim(),
      nights: n,
      pricePerNight: p,
      paidById: paidById || people[0]?.id || '',
      notes: notes.trim() || undefined,
    };
    onChange([next, ...items]);
    setName('');
    setPricePerNight('');
    setNotes('');
  };

  const getPerson = (id: string) => people.find((p) => p.id === id);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      <form
        onSubmit={handleAdd}
        className="lg:col-span-5 bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-4 space-y-3 h-fit"
      >
        <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          Añadir alojamiento
        </h2>

        <input
          type="text"
          required
          placeholder="Nombre (ej: Hotel Centro, Airbnb...) *"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full px-3 py-2 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-300"
        />

        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            required
            min="1"
            step="1"
            placeholder="Noches *"
            value={nights}
            onChange={(e) => setNights(e.target.value)}
            className="w-full px-3 py-2 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 font-mono-num text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-300"
          />
          <input
            type="number"
            required
            min="0"
            step="0.01"
            placeholder="€ / noche *"
            value={pricePerNight}
            onChange={(e) => setPricePerNight(e.target.value)}
            className="w-full px-3 py-2 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 font-mono-num text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-300"
          />
        </div>

        {Number(pricePerNight) > 0 && Number(nights) > 0 && (
          <div className="text-xs text-zinc-500 dark:text-zinc-400 bg-zinc-50 dark:bg-zinc-800/60 px-3 py-1.5 rounded-md flex justify-between">
            <span>Subtotal</span>
            <span className="font-mono-num font-semibold text-zinc-900 dark:text-zinc-100">
              {formatEuro(Number(nights) * Number(pricePerNight))}
            </span>
          </div>
        )}

        <div className="grid grid-cols-2 gap-2">
          <select
            value={paidById || people[0]?.id || ''}
            onChange={(e) => setPaidById(e.target.value)}
            aria-label="Pagado por"
            className="w-full px-2.5 py-2 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-300"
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
            className="w-full px-3 py-2 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-300"
          />
        </div>

        <button
          type="submit"
          className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-zinc-200 text-white dark:text-zinc-900 font-medium text-xs transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          Añadir
        </button>
      </form>

      <div className="lg:col-span-7 bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Estancias ({items.length})
          </h3>
          <span className="font-mono-num text-sm font-semibold">
            {formatEuro(total)}
          </span>
        </div>

        {items.length === 0 ? (
          <p className="text-xs text-zinc-500 dark:text-zinc-400 text-center py-6">
            Sin alojamientos todavía.
          </p>
        ) : (
          <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {items.map((item) => {
              const payer = getPerson(item.paidById);
              const subtotal = item.nights * item.pricePerNight;
              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2.5 py-2.5 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <div className="font-medium text-xs sm:text-sm truncate">{item.name}</div>
                    <div className="text-[11px] text-zinc-500 dark:text-zinc-400 flex flex-wrap items-center gap-1.5">
                      <span className="font-mono-num">
                        {item.nights}n × {formatEuro(item.pricePerNight)}
                      </span>
                      {payer && <span>· {payer.name}</span>}
                      {item.notes && <span className="truncate">· {item.notes}</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="font-mono-num font-semibold text-xs sm:text-sm">{formatEuro(subtotal)}</span>
                    <button
                      onClick={() => onChange(items.filter((i) => i.id !== item.id))}
                      className="p-1 rounded text-zinc-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors cursor-pointer"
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
