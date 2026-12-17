import { useState } from 'react';
import { ArrowRight, Trash2, UserPlus, Users } from 'lucide-react';
import { AVATAR_COLORS } from '../data/presets';
import type { Person } from '../types/trip';
import type { TripSummary } from '../utils/calculations';
import { formatEuro } from '../utils/calculations';
import { generateId } from '../utils/storage';

interface GroupPanelProps {
  people: Person[];
  summary: TripSummary;
  onChange: (people: Person[]) => void;
}

export function GroupPanel({ people, summary, onChange }: GroupPanelProps) {
  const [name, setName] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const color = AVATAR_COLORS[people.length % AVATAR_COLORS.length];
    onChange([...people, { id: generateId(), name: name.trim(), color }]);
    setName('');
  };

  const handleRemove = (id: string) => {
    if (people.length <= 1) return;
    onChange(people.filter((p) => p.id !== id));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      <div className="lg:col-span-6 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3.5">
        <h2 className="text-sm font-bold flex items-center gap-1.5">
          <Users className="w-4 h-4 text-sky-500" />
          Viajeros ({people.length})
        </h2>

        <form onSubmit={handleAdd} className="flex gap-2">
          <input
            type="text"
            placeholder="Añadir persona..."
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="flex-1 min-w-0 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs transition-colors shrink-0 cursor-pointer"
          >
            <UserPlus className="w-3.5 h-3.5" />
            Añadir
          </button>
        </form>

        <div className="space-y-2">
          {people.map((person) => {
            const paid = summary.paidByPerson[person.id] ?? 0;
            const balance = summary.balanceByPerson[person.id] ?? 0;
            return (
              <div
                key={person.id}
                className="flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className="w-7 h-7 rounded-full flex items-center justify-center text-white font-bold text-[11px] shrink-0"
                    style={{ backgroundColor: person.color }}
                  >
                    {person.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <div className="font-semibold text-xs sm:text-sm truncate">{person.name}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono-num">
                      Pagado: {formatEuro(paid)}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <span
                    className={`font-mono-num text-[11px] font-bold px-2 py-0.5 rounded-full ${
                      balance > 0.01
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                        : balance < -0.01
                        ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                        : 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                    }`}
                  >
                    {balance >= 0 ? '+' : ''}
                    {formatEuro(balance)}
                  </span>
                  {people.length > 1 && (
                    <button
                      onClick={() => handleRemove(person.id)}
                      className="p-1 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/60 transition-colors cursor-pointer"
                      title="Quitar del grupo"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="lg:col-span-6 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
        <div className="flex items-baseline justify-between">
          <h2 className="text-sm font-bold">Ajuste de cuentas</h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Cuota: <strong className="font-mono-num text-slate-800 dark:text-slate-200">{formatEuro(summary.perPerson)}</strong>
          </span>
        </div>

        {summary.settlements.length === 0 ? (
          <div className="py-6 text-center text-xs text-slate-500 dark:text-slate-400 rounded-lg border border-dashed border-slate-200 dark:border-slate-800">
            Todo cuadrado. Nadie debe dinero.
          </div>
        ) : (
          <div className="space-y-2">
            {summary.settlements.map((s, idx) => (
              <div
                key={`${s.fromId}-${s.toId}-${idx}`}
                className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg bg-sky-50/70 dark:bg-sky-950/30 border border-sky-200/70 dark:border-sky-900"
              >
                <div className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold min-w-0">
                  <span className="truncate">{s.fromName}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
                  <span className="truncate">{s.toName}</span>
                </div>
                <span className="font-mono-num text-xs sm:text-sm font-extrabold text-sky-700 dark:text-sky-300 shrink-0">
                  {formatEuro(s.amount)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
