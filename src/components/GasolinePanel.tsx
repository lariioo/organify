import { useState } from 'react';
import {
  Briefcase,
  Car,
  ChevronRight,
  Fuel,
  Map,
  Repeat,
  Users,
  X,
} from 'lucide-react';
import { CAR_PRESETS, FUEL_PRESETS } from '../data/presets';
import type { GasolineData, Person } from '../types/trip';
import { calculateGasoline, formatEuro } from '../utils/calculations';

interface GasolinePanelProps {
  gasoline: GasolineData;
  people: Person[];
  onChange: (next: GasolineData) => void;
}

export function GasolinePanel({ gasoline, people, onChange }: GasolinePanelProps) {
  const [showCarModal, setShowCarModal] = useState(false);
  const [showFuelModal, setShowFuelModal] = useState(false);

  const summary = calculateGasoline(gasoline);

  const update = (patch: Partial<GasolineData>) => {
    onChange({ ...gasoline, ...patch });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      {/* Compact Result Card (top on mobile, right on desktop) */}
      <div className="lg:col-span-5 lg:order-2">
        <div className="lake-gradient text-white rounded-xl p-4 sm:p-5">
          <div className="flex items-baseline justify-between gap-2">
            <div>
              <div className="text-[11px] uppercase tracking-wider font-semibold text-sky-200">
                Coste gasolina
              </div>
              <div className="font-mono-num text-2xl sm:text-3xl font-extrabold mt-0.5">
                {formatEuro(summary.total)}
              </div>
            </div>
            <div className="text-right">
              <div className="text-[11px] text-sky-200">Por persona</div>
              <div className="font-mono-num text-base sm:text-lg font-bold">
                {formatEuro(summary.perPerson)}
              </div>
            </div>
          </div>

          <div className="mt-3.5 pt-3 border-t border-white/20 grid grid-cols-4 lg:grid-cols-2 gap-2 text-xs">
            <div className="bg-white/10 rounded-lg p-2">
              <div className="text-sky-200 text-[10px]">Km</div>
              <div className="font-mono-num font-bold">{summary.effectiveKm.toFixed(0)}</div>
            </div>
            <div className="bg-white/10 rounded-lg p-2">
              <div className="text-sky-200 text-[10px]">Litros</div>
              <div className="font-mono-num font-bold">{summary.litersUsed.toFixed(1)} l</div>
            </div>
            <div className="bg-white/10 rounded-lg p-2">
              <div className="text-sky-200 text-[10px]">€/l</div>
              <div className="font-mono-num font-bold">{gasoline.pricePerLiter.toFixed(3)}</div>
            </div>
            <div className="bg-white/10 rounded-lg p-2">
              <div className="text-sky-200 text-[10px]">Equipaje</div>
              <div className="font-bold">{gasoline.hasLuggage ? 'SÍ' : 'NO'}</div>
            </div>
          </div>

          <div className="mt-3 space-y-1 text-[11px] text-sky-100/90">
            <div className="flex justify-between">
              <span>Combustible</span>
              <span className="font-mono-num font-semibold">{formatEuro(summary.fuelCost)}</span>
            </div>
            <div className="flex justify-between">
              <span>Factor peso / equipaje</span>
              <span className="font-mono-num font-semibold">{formatEuro(summary.extraCost)}</span>
            </div>
            {summary.tolls > 0 && (
              <div className="flex justify-between">
                <span>Peajes</span>
                <span className="font-mono-num font-semibold">{formatEuro(summary.tolls)}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Inputs */}
      <div className="lg:col-span-7 lg:order-1 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3.5">
        {/* Distancia */}
        <div>
          <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 flex items-center gap-1 mb-1">
            <Map className="w-3.5 h-3.5" />
            Distancia (km)
          </label>
          <div className="flex gap-2">
            <input
              type="number"
              min="0"
              step="1"
              value={gasoline.km || ''}
              onChange={(e) => update({ km: Math.max(0, Number(e.target.value) || 0) })}
              placeholder="Ej: 350"
              className="flex-1 min-w-0 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono-num text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
            <button
              type="button"
              onClick={() => update({ roundTrip: !gasoline.roundTrip })}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border transition-colors shrink-0 cursor-pointer ${
                gasoline.roundTrip
                  ? 'bg-sky-50 dark:bg-sky-950/60 border-sky-400 text-sky-700 dark:text-sky-300'
                  : 'border-slate-300 dark:border-slate-700 text-slate-500 dark:text-slate-400'
              }`}
            >
              <Repeat className="w-3.5 h-3.5" />
              {gasoline.roundTrip ? 'Ida/vuelta' : 'Solo ida'}
            </button>
          </div>
        </div>

        {/* Consumo */}
        <div>
          <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 flex items-center gap-1 mb-1">
            <Car className="w-3.5 h-3.5" />
            Consumo (l/100km)
          </label>
          <div className="flex gap-2">
            <input
              type="number"
              min="0"
              step="0.1"
              value={gasoline.consumption || ''}
              onChange={(e) => update({ consumption: Math.max(0, Number(e.target.value) || 0) })}
              placeholder="6.9"
              className="flex-1 min-w-0 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono-num text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
            <button
              type="button"
              onClick={() => setShowCarModal(true)}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 hover:border-sky-500 text-xs font-semibold shrink-0 cursor-pointer"
            >
              Coche
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Precio combustible */}
        <div>
          <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 flex items-center gap-1 mb-1">
            <Fuel className="w-3.5 h-3.5" />
            Precio (€/l)
          </label>
          <div className="flex gap-2">
            <input
              type="number"
              min="0"
              step="0.001"
              value={gasoline.pricePerLiter || ''}
              onChange={(e) => update({ pricePerLiter: Math.max(0, Number(e.target.value) || 0) })}
              placeholder="1.416"
              className="flex-1 min-w-0 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono-num text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
            <button
              type="button"
              onClick={() => setShowFuelModal(true)}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 hover:border-sky-500 text-xs font-semibold shrink-0 cursor-pointer"
            >
              Tipo
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Pasajeros */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 flex items-center gap-1">
              <Users className="w-3.5 h-3.5" />
              Pasajeros: <span className="font-mono-num text-sky-600 dark:text-sky-400">{gasoline.passengers}</span>
            </label>
            {people.length !== gasoline.passengers && people.length <= 9 && (
              <button
                type="button"
                onClick={() => update({ passengers: people.length })}
                className="text-[11px] text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
              >
                Usar grupo ({people.length})
              </button>
            )}
          </div>
          <input
            type="range"
            min="1"
            max="9"
            step="1"
            value={gasoline.passengers}
            onChange={(e) => update({ passengers: Number(e.target.value) })}
            className="w-full accent-sky-600 cursor-pointer"
          />
        </div>

        {/* Equipaje + Peajes */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => update({ hasLuggage: !gasoline.hasLuggage })}
            className={`flex items-center justify-between px-3 py-2 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
              gasoline.hasLuggage
                ? 'bg-sky-50 dark:bg-sky-950/50 border-sky-400 text-sky-800 dark:text-sky-200'
                : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
            }`}
          >
            <span className="flex items-center gap-1.5">
              <Briefcase className="w-3.5 h-3.5" />
              Equipaje
            </span>
            <span>{gasoline.hasLuggage ? 'SÍ' : 'NO'}</span>
          </button>

          <input
            type="number"
            min="0"
            step="0.5"
            value={gasoline.tolls || ''}
            onChange={(e) => update({ tolls: Math.max(0, Number(e.target.value) || 0) })}
            placeholder="Peajes (€)"
            aria-label="Peajes en euros"
            className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono-num text-xs focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
        </div>

        {people.length > 0 && (
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Pagado por
            </label>
            <select
              value={gasoline.paidById || people[0]?.id}
              onChange={(e) => update({ paidById: e.target.value })}
              className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-sky-500"
            >
              {people.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Car Preset Modal */}
      {showCarModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowCarModal(false)}
        >
          <div
            className="w-full max-w-md bg-white dark:bg-slate-900 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-800 p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold">Tipo de vehículo</h3>
              <button
                onClick={() => setShowCarModal(false)}
                className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[65vh] overflow-y-auto">
              {CAR_PRESETS.map((car) => (
                <button
                  key={car.id}
                  type="button"
                  onClick={() => {
                    update({ consumption: car.consumption });
                    setShowCarModal(false);
                  }}
                  className="flex items-center justify-between px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-sky-500 hover:bg-sky-50 dark:hover:bg-sky-950/40 text-left transition-colors cursor-pointer"
                >
                  <div>
                    <div className="font-semibold text-xs">{car.name}</div>
                    <div className="text-[11px] text-slate-400">{car.description}</div>
                  </div>
                  <span className="font-mono-num text-xs font-bold text-sky-700 dark:text-sky-400 shrink-0 ml-2">
                    {car.consumption} l
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Fuel Preset Modal */}
      {showFuelModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowFuelModal(false)}
        >
          <div
            className="w-full max-w-xs bg-white dark:bg-slate-900 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-800 p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold">Combustible</h3>
              <button
                onClick={() => setShowFuelModal(false)}
                className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-1.5">
              {FUEL_PRESETS.map((fuel) => (
                <button
                  key={fuel.id}
                  type="button"
                  onClick={() => {
                    update({ pricePerLiter: fuel.price });
                    setShowFuelModal(false);
                  }}
                  className="w-full flex items-center justify-between p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-sky-500 hover:bg-sky-50 dark:hover:bg-sky-950/40 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`w-8 h-8 rounded-lg flex items-center justify-center font-extrabold text-[11px] ${
                        fuel.textDark ? 'text-slate-900' : 'text-white'
                      }`}
                      style={{ backgroundColor: fuel.color }}
                    >
                      {fuel.shortName}
                    </span>
                    <span className="font-semibold text-xs">{fuel.name}</span>
                  </div>
                  <span className="font-mono-num font-bold text-xs text-slate-600 dark:text-slate-300">
                    {fuel.price.toFixed(3)} €
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
