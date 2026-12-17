import {
  ArrowRight,
  BedDouble,
  Compass,
  Fuel,
  Users,
  Utensils,
} from 'lucide-react';
import type { Trip, TripTab } from '../types/trip';
import type { TripSummary } from '../utils/calculations';
import { formatEuro } from '../utils/calculations';

interface SummaryPanelProps {
  trip: Trip;
  summary: TripSummary;
  onSelectTab: (tab: TripTab) => void;
}

export function SummaryPanel({ trip, summary, onSelectTab }: SummaryPanelProps) {
  const categories = [
    {
      id: 'gasoline' as TripTab,
      label: 'Gasolina',
      amount: summary.gasolineTotal,
      color: 'bg-sky-500',
      icon: Fuel,
      iconBg: 'bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300',
      subtitle:
        trip.gasoline.km > 0
          ? `${trip.gasoline.km * (trip.gasoline.roundTrip ? 2 : 1)} km`
          : 'Sin calcular',
    },
    {
      id: 'food' as TripTab,
      label: 'Comida',
      amount: summary.foodTotal,
      color: 'bg-orange-500',
      icon: Utensils,
      iconBg: 'bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300',
      subtitle: `${trip.food.length} ${trip.food.length === 1 ? 'gasto' : 'gastos'}`,
    },
    {
      id: 'stay' as TripTab,
      label: 'Estancia',
      amount: summary.stayTotal,
      color: 'bg-violet-500',
      icon: BedDouble,
      iconBg: 'bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300',
      subtitle: `${trip.stay.length} ${trip.stay.length === 1 ? 'noche/s' : 'estancias'}`,
    },
    {
      id: 'activities' as TripTab,
      label: 'Planes',
      amount: summary.activitiesTotal,
      color: 'bg-emerald-500',
      icon: Compass,
      iconBg: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
      subtitle: `${trip.activities.length} ${trip.activities.length === 1 ? 'plan' : 'planes'}`,
    },
  ];

  return (
    <div className="space-y-4">
      {/* 2x2 Grid on mobile, 4 cols on desktop */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5">
        {categories.map((cat) => {
          const Icon = cat.icon;
          const pct = summary.grandTotal > 0 ? Math.round((cat.amount / summary.grandTotal) * 100) : 0;
          return (
            <button
              key={cat.id}
              onClick={() => onSelectTab(cat.id)}
              className="text-left bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-sky-400 dark:hover:border-sky-500 p-3.5 transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${cat.iconBg}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-[11px] font-mono-num font-semibold text-slate-400">{pct}%</span>
              </div>
              <div className="mt-2.5">
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {cat.label}
                </div>
                <div className="font-mono-num text-base sm:text-lg font-extrabold mt-0.5">
                  {formatEuro(cat.amount)}
                </div>
                <div className="text-[11px] text-slate-400 truncate">{cat.subtitle}</div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Distribution bar */}
      {summary.grandTotal > 0 && (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 sm:p-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Distribución
            </h3>
            <span className="text-xs font-mono-num text-slate-500">
              {formatEuro(summary.grandTotal)}
            </span>
          </div>
          <div className="h-2.5 rounded-full overflow-hidden flex bg-slate-100 dark:bg-slate-800">
            {categories.map((cat) => {
              const width = (cat.amount / summary.grandTotal) * 100;
              if (width <= 0) return null;
              return (
                <div
                  key={cat.id}
                  style={{ width: `${width}%` }}
                  className={cat.color}
                  title={`${cat.label}: ${formatEuro(cat.amount)}`}
                />
              );
            })}
          </div>
          <div className="mt-2.5 flex flex-wrap gap-3 text-[11px] text-slate-500 dark:text-slate-400">
            {categories.map((cat) => (
              <span key={cat.id} className="inline-flex items-center gap-1">
                <span className={`w-2 h-2 rounded-full ${cat.color}`} />
                {cat.label}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Settlements Preview */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 sm:p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-sky-500" />
            Reparto ({trip.people.length})
          </h3>
          <button
            onClick={() => onSelectTab('group')}
            className="text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
          >
            Ver grupo →
          </button>
        </div>

        {summary.settlements.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {summary.grandTotal === 0
              ? 'Añade gastos en cualquier categoría para ver el reparto.'
              : 'Las cuentas están cuadradas.'}
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {summary.settlements.map((s, idx) => (
              <div
                key={`${s.fromId}-${s.toId}-${idx}`}
                className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-800"
              >
                <div className="flex items-center gap-1.5 text-xs font-semibold min-w-0">
                  <span className="truncate">{s.fromName}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                  <span className="truncate">{s.toName}</span>
                </div>
                <span className="font-mono-num text-xs font-bold text-sky-600 dark:text-sky-400 shrink-0">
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
