import { useState } from 'react';
import { Coffee, Plus, ShoppingCart, Trash2, Utensils } from 'lucide-react';
import type { FoodCategory, FoodItem, Person } from '../types/trip';
import { formatEuro } from '../utils/calculations';
import { generateId } from '../utils/storage';

interface FoodPanelProps {
  items: FoodItem[];
  people: Person[];
  onChange: (items: FoodItem[]) => void;
}

const CATEGORIES: { id: FoodCategory; label: string }[] = [
  { id: 'restaurante', label: 'Restaurante' },
  { id: 'supermercado', label: 'Supermercado' },
  { id: 'cafe', label: 'Café / Bar' },
  { id: 'otro', label: 'Otro' },
];

export function FoodPanel({ items, people, onChange }: FoodPanelProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<FoodCategory>('restaurante');
  const [amount, setAmount] = useState('');
  const [paidById, setPaidById] = useState(people[0]?.id ?? '');
  const [notes, setNotes] = useState('');

  const total = items.reduce((acc, i) => acc + i.amount, 0);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(amount);
    if (!title.trim() || Number.isNaN(num) || num < 0) return;
    const next: FoodItem = {
      id: generateId(),
      title: title.trim(),
      category,
      amount: num,
      paidById: paidById || people[0]?.id || '',
      notes: notes.trim() || undefined,
    };
    onChange([next, ...items]);
    setTitle('');
    setAmount('');
    setNotes('');
  };

  const getPerson = (id: string) => people.find((p) => p.id === id);

  const renderIcon = (cat: FoodCategory) => {
    if (cat === 'supermercado') return <ShoppingCart className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />;
    if (cat === 'cafe') return <Coffee className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />;
    return <Utensils className="w-3.5 h-3.5 text-orange-600 dark:text-orange-400" />;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      <form
        onSubmit={handleAdd}
        className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3 h-fit"
      >
        <h2 className="text-sm font-bold flex items-center gap-1.5">
          <Utensils className="w-4 h-4 text-orange-500" />
          Añadir comida
        </h2>

        <input
          type="text"
          required
          placeholder="Concepto (ej: Cena pizzería) *"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
        />

        <div className="grid grid-cols-2 gap-2">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as FoodCategory)}
            className="w-full px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs focus:outline-none focus:ring-2 focus:ring-sky-500"
          >
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
          <input
            type="number"
            required
            min="0"
            step="0.01"
            placeholder="Importe (€) *"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono-num text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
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
            Gastos ({items.length})
          </h3>
          <span className="font-mono-num text-sm font-bold text-orange-600 dark:text-orange-400">
            {formatEuro(total)}
          </span>
        </div>

        {items.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400 text-center py-6">
            Sin gastos de comida todavía.
          </p>
        ) : (
          <div className="space-y-2">
            {items.map((item) => {
              const payer = getPerson(item.paidById);
              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-7 h-7 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0">
                      {renderIcon(item.category)}
                    </div>
                    <div className="min-w-0">
                      <div className="font-semibold text-xs sm:text-sm truncate">{item.title}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-1.5">
                        <span className="capitalize">{item.category}</span>
                        {payer && <span>· {payer.name}</span>}
                        {item.notes && <span className="truncate">· {item.notes}</span>}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="font-mono-num font-bold text-xs sm:text-sm">{formatEuro(item.amount)}</span>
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
