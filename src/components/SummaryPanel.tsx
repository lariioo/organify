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
      barColor: 'bg-zinc-900 dark:bg-zinc-100',
      icon: Fuel,
      subtitle:
        trip.gasoline.km > 0
          ? `${trip.gasoline.km * (trip.gasoline.roundTrip ? 2 : 1)} km`
          : 'Sin calcular',
    },
    {
      id: 'food' as TripTab,
      label: 'Comida',
      amount: summary.foodTotal,
      barColor: 'bg-zinc-600 dark:bg-zinc-400',
      icon: Utensils,
      subtitle: `${trip.food.length} ${trip.food.length === 1 ? 'gasto' : 'gastos'}`,
    },
    {
      id: 'stay' as TripTab,
      label: 'Estancia',
      amount: summary.stayTotal,
      barColor: 'bg-zinc-400 dark:bg-zinc-600',
      icon: BedDouble,
      subtitle: `${trip.stay.length} ${trip.stay.length === 1 ? 'estancia' : 'estancias'}`,
    },
    {
      id: 'activities' as TripTab,
      label: 'Planes',
      amount: summary.activitiesTotal,
      barColor: 'bg-zinc-300 dark:bg-zinc-700',
      icon: Compass,
      subtitle: `${trip.activities.length} ${trip.activities.length === 1 ? 'plan' : 'planes'}`,
    },
  ];

  return (
    <div className="space-y-4">
      {/* 2x2 Grid on mobile, 4 cols on desktop */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        {categories.map((cat) => {
          const Icon = cat.icon;
          const pct = summary.grandTotal > 0 ? Math.round((cat.amount / summary.grandTotal) * 100) : 0;
          return (
            <button
              key={cat.id}
              onClick={() => onSelectTab(cat.id)}
              className="text-left bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600 p-3.5 transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between text-zinc-400 dark:text-zinc-500">
                <Icon className="w-4 h-4" />
                <span className="text-[11px] font-mono-num">{pct}%</span>
              </div>
              <div className="mt-2.5">
                <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  {cat.label}
                </div>
                <div className="font-mono-num text-base sm:text-lg font-semibold text-zinc-900 dark:text-zinc-100 mt-0.5">
                  {formatEuro(cat.amount)}
                </div>
                <div className="text-[11px] text-zinc-400 dark:text-zinc-500 truncate">{cat.subtitle}</div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Distribution bar */}
      {summary.grandTotal > 0 && (
        <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-3.5 sm:p-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Distribución
            </h3>
            <span className="text-xs font-mono-num text-zinc-500">
              {formatEuro(summary.grandTotal)}
            </span>
          </div>
          <div className="h-2 rounded-full overflow-hidden flex bg-zinc-100 dark:bg-zinc-800">
            {categories.map((cat) => {
              const width = (cat.amount / summary.grandTotal) * 100;
              if (width <= 0) return null;
              return (
                <div
                  key={cat.id}
                  style={{ width: `${width}%` }}
                  className={cat.barColor}
                  title={`${cat.label}: ${formatEuro(cat.amount)}`}
                />
              );
            })}
          </div>
          <div className="mt-2.5 flex flex-wrap gap-3 text-[11px] text-zinc-500 dark:text-zinc-400">
            {categories.map((cat) => (
              <span key={cat.id} className="inline-flex items-center gap-1.5">
                <span className={`w-2 h-2 rounded-full ${cat.barColor}`} />
                {cat.label}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Settlements Preview */}
      <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-3.5 sm:p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5" />
            Reparto ({trip.people.length})
          </h3>
          <button
            onClick={() => onSelectTab('group')}
            className="text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-100 underline underline-offset-2 cursor-pointer"
          >
            Ver grupo
          </button>
        </div>

        {summary.settlements.length === 0 ? (
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            {summary.grandTotal === 0
              ? 'Añade gastos en cualquier categoría para ver el reparto.'
              : 'Las cuentas están cuadradas.'}
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {summary.settlements.map((s, idx) => (
              <div
                key={`${s.fromId}-${s.toId}-${idx}`}
                className="flex items-center justify-between gap-2 px-3 py-2 rounded-md bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/70 dark:border-zinc-800"
              >
                <div className="flex items-center gap-1.5 text-xs font-medium min-w-0">
                  <span className="truncate">{s.fromName}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                  <span className="truncate">{s.toName}</span>
                </div>
                <span className="font-mono-num text-xs font-semibold text-zinc-900 dark:text-zinc-100 shrink-0">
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
