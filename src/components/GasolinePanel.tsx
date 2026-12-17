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
      {/* Compact Result Card */}
      <div className="lg:col-span-5 lg:order-2">
        <div className="bg-zinc-900 dark:bg-zinc-900 text-zinc-50 rounded-lg border border-zinc-800 p-4 sm:p-5">
          <div className="flex items-baseline justify-between gap-2">
            <div>
              <div className="text-[10px] uppercase tracking-wider font-medium text-zinc-400">
                Coste gasolina
              </div>
              <div className="font-mono-num text-2xl sm:text-3xl font-semibold mt-0.5">
                {formatEuro(summary.total)}
              </div>
            </div>
            <div className="text-right">
              <div className="text-[10px] uppercase tracking-wider text-zinc-400">Por persona</div>
              <div className="font-mono-num text-base font-semibold">
                {formatEuro(summary.perPerson)}
              </div>
            </div>
          </div>

          <div className="mt-3.5 pt-3 border-t border-zinc-800 grid grid-cols-4 lg:grid-cols-2 gap-2 text-xs">
            <div className="bg-zinc-800/70 rounded-md p-2">
              <div className="text-zinc-400 text-[10px]">Km</div>
              <div className="font-mono-num font-semibold">{summary.effectiveKm.toFixed(0)}</div>
            </div>
            <div className="bg-zinc-800/70 rounded-md p-2">
              <div className="text-zinc-400 text-[10px]">Litros</div>
              <div className="font-mono-num font-semibold">{summary.litersUsed.toFixed(1)} l</div>
            </div>
            <div className="bg-zinc-800/70 rounded-md p-2">
              <div className="text-zinc-400 text-[10px]">€/l</div>
              <div className="font-mono-num font-semibold">{gasoline.pricePerLiter.toFixed(3)}</div>
            </div>
            <div className="bg-zinc-800/70 rounded-md p-2">
              <div className="text-zinc-400 text-[10px]">Equipaje</div>
              <div className="font-semibold">{gasoline.hasLuggage ? 'SÍ' : 'NO'}</div>
            </div>
          </div>

          <div className="mt-3 space-y-1 text-[11px] text-zinc-400">
            <div className="flex justify-between">
              <span>Combustible</span>
              <span className="font-mono-num text-zinc-200">{formatEuro(summary.fuelCost)}</span>
            </div>
            <div className="flex justify-between">
              <span>Factor peso / equipaje</span>
              <span className="font-mono-num text-zinc-200">{formatEuro(summary.extraCost)}</span>
            </div>
            {summary.tolls > 0 && (
              <div className="flex justify-between">
                <span>Peajes</span>
                <span className="font-mono-num text-zinc-200">{formatEuro(summary.tolls)}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Inputs */}
      <div className="lg:col-span-7 lg:order-1 bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-4 space-y-3.5">
        {/* Distancia */}
        <div>
          <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400 flex items-center gap-1 mb-1">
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
              className="flex-1 min-w-0 px-3 py-2 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 font-mono-num text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-300"
            />
            <button
              type="button"
              onClick={() => update({ roundTrip: !gasoline.roundTrip })}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium border transition-colors shrink-0 cursor-pointer ${
                gasoline.roundTrip
                  ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900 dark:border-zinc-100'
                  : 'border-zinc-300 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400'
              }`}
            >
              <Repeat className="w-3.5 h-3.5" />
              {gasoline.roundTrip ? 'Ida/vuelta' : 'Solo ida'}
            </button>
          </div>
        </div>

        {/* Consumo */}
        <div>
          <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400 flex items-center gap-1 mb-1">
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
              className="flex-1 min-w-0 px-3 py-2 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 font-mono-num text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-300"
            />
            <button
              type="button"
              onClick={() => setShowCarModal(true)}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-md border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-medium shrink-0 cursor-pointer"
            >
              Coche
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Precio combustible */}
        <div>
          <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400 flex items-center gap-1 mb-1">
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
              className="flex-1 min-w-0 px-3 py-2 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 font-mono-num text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-300"
            />
            <button
              type="button"
              onClick={() => setShowFuelModal(true)}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-md border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-medium shrink-0 cursor-pointer"
            >
              Tipo
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Pasajeros */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400 flex items-center gap-1">
              <Users className="w-3.5 h-3.5" />
              Pasajeros:{' '}
              <span className="font-mono-num font-semibold text-zinc-900 dark:text-zinc-100">
                {gasoline.passengers}
              </span>
            </label>
            {people.length !== gasoline.passengers && people.length <= 9 && (
              <button
                type="button"
                onClick={() => update({ passengers: people.length })}
                className="text-[11px] text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 underline underline-offset-2 cursor-pointer"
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
            className="w-full accent-zinc-900 dark:accent-zinc-100 cursor-pointer"
          />
        </div>

        {/* Equipaje + Peajes */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => update({ hasLuggage: !gasoline.hasLuggage })}
            className={`flex items-center justify-between px-3 py-2 rounded-md border text-xs font-medium transition-colors cursor-pointer ${
              gasoline.hasLuggage
                ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900 dark:border-zinc-100'
                : 'border-zinc-300 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400'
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
            className="w-full px-3 py-2 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 font-mono-num text-xs focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-300"
          />
        </div>

        {people.length > 0 && (
          <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between gap-2">
            <label className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Pagado por
            </label>
            <select
              value={gasoline.paidById || people[0]?.id}
              onChange={(e) => update({ paidById: e.target.value })}
              className="px-2.5 py-1.5 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-300"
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
          className="fixed inset-0 z-50 bg-zinc-950/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setShowCarModal(false)}
        >
          <div
            className="w-full max-w-md bg-white dark:bg-zinc-900 rounded-lg shadow-xl border border-zinc-200 dark:border-zinc-800 p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold">Tipo de vehículo</h3>
              <button
                onClick={() => setShowCarModal(false)}
                className="p-1 rounded hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-[65vh] overflow-y-auto">
              {CAR_PRESETS.map((car) => (
                <button
                  key={car.id}
                  type="button"
                  onClick={() => {
                    update({ consumption: car.consumption });
                    setShowCarModal(false);
                  }}
                  className="flex items-center justify-between px-3 py-2 rounded-md border border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600 hover:bg-zinc-50 dark:hover:bg-zinc-800/60 text-left transition-colors cursor-pointer"
                >
                  <div>
                    <div className="font-medium text-xs">{car.name}</div>
                    <div className="text-[11px] text-zinc-400">{car.description}</div>
                  </div>
                  <span className="font-mono-num text-xs font-semibold shrink-0 ml-2">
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
          className="fixed inset-0 z-50 bg-zinc-950/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setShowFuelModal(false)}
        >
          <div
            className="w-full max-w-xs bg-white dark:bg-zinc-900 rounded-lg shadow-xl border border-zinc-200 dark:border-zinc-800 p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold">Combustible</h3>
              <button
                onClick={() => setShowFuelModal(false)}
                className="p-1 rounded hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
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
                  className="w-full flex items-center justify-between p-2 rounded-md border border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600 hover:bg-zinc-50 dark:hover:bg-zinc-800/60 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`w-7 h-7 rounded flex items-center justify-center font-bold text-[10px] ${
                        fuel.textDark ? 'text-zinc-900' : 'text-white'
                      }`}
                      style={{ backgroundColor: fuel.color }}
                    >
                      {fuel.shortName}
                    </span>
                    <span className="font-medium text-xs">{fuel.name}</span>
                  </div>
                  <span className="font-mono-num font-semibold text-xs text-zinc-600 dark:text-zinc-300">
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
