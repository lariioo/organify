import { useState } from 'react';
import { BedDouble, Plus, Trash2 } from 'lucide-react';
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
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <form
        onSubmit={handleAdd}
        className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4 h-fit"
      >
        <h2 className="text-lg font-bold flex items-center gap-2">
          <BedDouble className="w-5 h-5 text-violet-500" />
          Añadir alojamiento
        </h2>

        <div>
          <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
            Nombre del alojamiento *
          </label>
          <input
            type="text"
            required
            placeholder="Ej: Hotel Centro, Airbnb Playa..."
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
              Noches *
            </label>
            <input
              type="number"
              required
              min="1"
              step="1"
              value={nights}
              onChange={(e) => setNights(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono-num text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
              Precio / noche (€) *
            </label>
            <input
              type="number"
              required
              min="0"
              step="0.01"
              placeholder="85.00"
              value={pricePerNight}
              onChange={(e) => setPricePerNight(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono-num text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>
        </div>

        {Number(pricePerNight) > 0 && Number(nights) > 0 && (
          <div className="text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/60 px-3 py-2 rounded-lg flex justify-between">
            <span>Subtotal estimado:</span>
            <span className="font-mono-num font-bold text-slate-800 dark:text-slate-200">
              {formatEuro(Number(nights) * Number(pricePerNight))}
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
              Pagado por
            </label>
            <select
              value={paidById || people[0]?.id || ''}
              onChange={(e) => setPaidById(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
            >
              {people.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
              Notas (opcional)
            </label>
            <input
              type="text"
              placeholder="Check-in, dirección..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>
        </div>

        <button
          type="submit"
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold text-sm transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Añadir alojamiento
        </button>
      </form>

      <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold">Estancias ({items.length})</h3>
          <span className="font-mono-num font-bold text-violet-600 dark:text-violet-400">
            {formatEuro(total)}
          </span>
        </div>

        {items.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400 text-center py-10">
            No has añadido alojamientos aún. Registra hoteles, casas rurales o campings aquí.
          </p>
        ) : (
          <div className="space-y-2.5">
            {items.map((item) => {
              const payer = getPerson(item.paidById);
              const subtotal = item.nights * item.pricePerNight;
              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-sm truncate">{item.name}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-2 mt-0.5">
                      <span className="font-mono-num">
                        {item.nights} {item.nights === 1 ? 'noche' : 'noches'} ×{' '}
                        {formatEuro(item.pricePerNight)}
                      </span>
                      {payer && <span>· Pagó {payer.name}</span>}
                      {item.notes && <span className="truncate">· {item.notes}</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono-num font-bold text-sm">{formatEuro(subtotal)}</span>
                    <button
                      onClick={() => onChange(items.filter((i) => i.id !== item.id))}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/60 transition-colors cursor-pointer"
                      title="Eliminar"
                    >
                      <Trash2 className="w-4 h-4" />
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
