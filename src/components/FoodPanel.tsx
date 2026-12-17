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
    if (cat === 'supermercado') return <ShoppingCart className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />;
    if (cat === 'cafe') return <Coffee className="w-4 h-4 text-amber-600 dark:text-amber-400" />;
    return <Utensils className="w-4 h-4 text-orange-600 dark:text-orange-400" />;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Add Form */}
      <form
        onSubmit={handleAdd}
        className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4 h-fit"
      >
        <h2 className="text-lg font-bold flex items-center gap-2">
          <Utensils className="w-5 h-5 text-orange-500" />
          Añadir gasto de comida
        </h2>

        <div>
          <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
            Concepto *
          </label>
          <input
            type="text"
            required
            placeholder="Ej: Cena en pizzería"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
              Categoría
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as FoodCategory)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
            >
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
              Importe (€) *
            </label>
            <input
              type="number"
              required
              min="0"
              step="0.01"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono-num text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>
        </div>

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
              placeholder="Ej: Menú del día"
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
          Añadir comida
        </button>
      </form>

      {/* List */}
      <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold">Gastos de comida ({items.length})</h3>
          <span className="font-mono-num font-bold text-orange-600 dark:text-orange-400">
            {formatEuro(total)}
          </span>
        </div>

        {items.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400 text-center py-10">
            No hay gastos de comida todavía. Añade restaurantes, compras o cafés desde el formulario.
          </p>
        ) : (
          <div className="space-y-2.5">
            {items.map((item) => {
              const payer = getPerson(item.paidById);
              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0">
                      {renderIcon(item.category)}
                    </div>
                    <div className="min-w-0">
                      <div className="font-semibold text-sm truncate">{item.title}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-2">
                        <span className="capitalize">{item.category}</span>
                        {payer && <span>· Pagó {payer.name}</span>}
                        {item.notes && <span className="truncate">· {item.notes}</span>}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono-num font-bold text-sm">{formatEuro(item.amount)}</span>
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
