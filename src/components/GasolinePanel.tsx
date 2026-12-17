import { useState } from 'react';
import {
  Briefcase,
  Car,
  ChevronRight,
  Fuel,
  Map,
  Receipt,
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
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left: Inputs (CalculateGasolineScreen) */}
      <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-5">
        <div>
          <h2 className="text-lg font-bold flex items-center gap-2">
            <Fuel className="w-5 h-5 text-sky-600 dark:text-sky-400" />
            Calculadora de gasolina
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Introduce los datos del trayecto o elige un tipo de coche y combustible orientativo.
          </p>
        </div>

        {/* Distancia + Ida y vuelta */}
        <div className="space-y-2">
          <label className="text-sm font-semibold flex items-center gap-1.5">
            <Map className="w-4 h-4 text-slate-400" />
            Distancia del trayecto (km)
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="number"
              min="0"
              step="1"
              value={gasoline.km || ''}
              onChange={(e) => update({ km: Math.max(0, Number(e.target.value) || 0) })}
              placeholder="Ej: 350"
              className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono-num focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
            <button
              type="button"
              onClick={() => update({ roundTrip: !gasoline.roundTrip })}
              className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border transition-colors cursor-pointer ${
                gasoline.roundTrip
                  ? 'bg-sky-50 dark:bg-sky-950/60 border-sky-400 text-sky-700 dark:text-sky-300'
                  : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <Repeat className="w-4 h-4" />
              {gasoline.roundTrip ? 'Ida y vuelta (×2)' : 'Solo ida'}
            </button>
          </div>
        </div>

        {/* Consumo del vehículo */}
        <div className="space-y-2">
          <label className="text-sm font-semibold flex items-center gap-1.5">
            <Car className="w-4 h-4 text-slate-400" />
            Consumo del vehículo (l/100km)
          </label>
          <div className="flex gap-2.5">
            <input
              type="number"
              min="0"
              step="0.1"
              value={gasoline.consumption || ''}
              onChange={(e) => update({ consumption: Math.max(0, Number(e.target.value) || 0) })}
              placeholder="Ej: 6.9"
              className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono-num focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
            <button
              type="button"
              onClick={() => setShowCarModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 hover:border-sky-500 hover:bg-sky-50 dark:hover:bg-sky-950/40 text-sm font-semibold transition-colors cursor-pointer"
            >
              Elegir coche
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Precio combustible */}
        <div className="space-y-2">
          <label className="text-sm font-semibold flex items-center gap-1.5">
            <Fuel className="w-4 h-4 text-slate-400" />
            Precio del combustible (€/l)
          </label>
          <div className="flex gap-2.5">
            <input
              type="number"
              min="0"
              step="0.001"
              value={gasoline.pricePerLiter || ''}
              onChange={(e) => update({ pricePerLiter: Math.max(0, Number(e.target.value) || 0) })}
              placeholder="Ej: 1.416"
              className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono-num focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
            <button
              type="button"
              onClick={() => setShowFuelModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 hover:border-sky-500 hover:bg-sky-50 dark:hover:bg-sky-950/40 text-sm font-semibold transition-colors cursor-pointer"
            >
              Combustible
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Pasajeros slider */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-sm font-semibold flex items-center gap-1.5">
              <Users className="w-4 h-4 text-slate-400" />
              Pasajeros en el coche
            </label>
            <div className="flex items-center gap-2">
              <span className="font-mono-num text-base font-bold text-sky-600 dark:text-sky-400">
                {gasoline.passengers}
              </span>
              {people.length !== gasoline.passengers && people.length <= 9 && (
                <button
                  type="button"
                  onClick={() => update({ passengers: people.length })}
                  className="text-xs text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
                >
                  Usar grupo ({people.length})
                </button>
              )}
            </div>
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
          <div className="flex justify-between text-xs text-slate-400 font-mono-num px-0.5">
            <span>1</span>
            <span>3</span>
            <span>5</span>
            <span>7</span>
            <span>9</span>
          </div>
        </div>

        {/* Equipaje + Peajes + Pagado por */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
          <button
            type="button"
            onClick={() => update({ hasLuggage: !gasoline.hasLuggage })}
            className={`flex items-center justify-between p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
              gasoline.hasLuggage
                ? 'bg-sky-50 dark:bg-sky-950/50 border-sky-400 text-sky-900 dark:text-sky-100'
                : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/60'
            }`}
          >
            <span className="flex items-center gap-2 text-sm font-semibold">
              <Briefcase className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              Equipaje cargado
            </span>
            <span
              className={`w-10 h-6 rounded-full p-1 transition-colors flex items-center ${
                gasoline.hasLuggage ? 'bg-sky-600 justify-end' : 'bg-slate-300 dark:bg-slate-700 justify-start'
              }`}
            >
              <span className="w-4 h-4 rounded-full bg-white shadow" />
            </span>
          </button>

          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
              Peajes (€ opcional)
            </label>
            <input
              type="number"
              min="0"
              step="0.5"
              value={gasoline.tolls || ''}
              onChange={(e) => update({ tolls: Math.max(0, Number(e.target.value) || 0) })}
              placeholder="0.00"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono-num text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>
        </div>

        {people.length > 0 && (
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
            <label className="text-sm font-medium text-slate-600 dark:text-slate-400">
              Pagado por
            </label>
            <select
              value={gasoline.paidById || people[0]?.id}
              onChange={(e) => update({ paidById: e.target.value })}
              className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-sky-500"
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

      {/* Right: Result Card (FinalGasolineCostScreen) */}
      <div className="lg:col-span-5 space-y-4">
        <div className="lake-gradient text-white rounded-2xl p-6 shadow-xl shadow-sky-900/15">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase tracking-wider font-bold text-sky-200">
              Coste final del trayecto
            </span>
            <Receipt className="w-5 h-5 text-sky-200" />
          </div>

          <div className="mt-4">
            <div className="font-mono-num text-4xl sm:text-5xl font-extrabold tracking-tight">
              {formatEuro(summary.total)}
            </div>
            <div className="mt-2 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur text-sm font-semibold font-mono-num">
              Precio por persona: {formatEuro(summary.perPerson)}
            </div>
          </div>

          <div className="mt-6 pt-5 border-t border-white/20 grid grid-cols-2 gap-3 text-sm">
            <div className="bg-white/10 rounded-xl p-3">
              <div className="text-sky-200 text-xs">Distancia total</div>
              <div className="font-mono-num font-bold text-base mt-0.5">
                {summary.effectiveKm.toFixed(0)} km
              </div>
            </div>
            <div className="bg-white/10 rounded-xl p-3">
              <div className="text-sky-200 text-xs">Combustible usado</div>
              <div className="font-mono-num font-bold text-base mt-0.5">
                {summary.litersUsed.toFixed(2)} l
              </div>
            </div>
            <div className="bg-white/10 rounded-xl p-3">
              <div className="text-sky-200 text-xs">Precio / litro</div>
              <div className="font-mono-num font-bold text-base mt-0.5">
                {gasoline.pricePerLiter.toFixed(3)} €
              </div>
            </div>
            <div className="bg-white/10 rounded-xl p-3">
              <div className="text-sky-200 text-xs">Equipaje</div>
              <div className="font-bold text-base mt-0.5">
                {gasoline.hasLuggage ? 'SÍ' : 'NO'}
              </div>
            </div>
          </div>

          <div className="mt-4 space-y-1.5 text-xs text-sky-100/90">
            <div className="flex justify-between">
              <span>Combustible ({summary.litersUsed.toFixed(2)} l)</span>
              <span className="font-mono-num font-semibold">{formatEuro(summary.fuelCost)}</span>
            </div>
            <div className="flex justify-between">
              <span>Factor peso pasajeros/equipaje</span>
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

      {/* Car Preset Modal */}
      {showCarModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowCarModal(false)}
        >
          <div
            className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold">Selecciona tipo de vehículo</h3>
              <button
                onClick={() => setShowCarModal(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[65vh] overflow-y-auto">
              {CAR_PRESETS.map((car) => (
                <button
                  key={car.id}
                  type="button"
                  onClick={() => {
                    update({ consumption: car.consumption });
                    setShowCarModal(false);
                  }}
                  className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-sky-500 hover:bg-sky-50 dark:hover:bg-sky-950/40 text-left transition-colors cursor-pointer"
                >
                  <div>
                    <div className="font-bold text-sm">{car.name}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {car.description}
                    </div>
                  </div>
                  <span className="font-mono-num text-sm font-bold text-sky-700 dark:text-sky-400 shrink-0 ml-2">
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
            className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold">Selecciona combustible</h3>
              <button
                onClick={() => setShowFuelModal(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-1 gap-2.5">
              {FUEL_PRESETS.map((fuel) => (
                <button
                  key={fuel.id}
                  type="button"
                  onClick={() => {
                    update({ pricePerLiter: fuel.price });
                    setShowFuelModal(false);
                  }}
                  className="flex items-center justify-between p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-sky-500 hover:bg-sky-50 dark:hover:bg-sky-950/40 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-10 h-10 rounded-xl flex items-center justify-center font-extrabold text-xs shadow-sm ${
                        fuel.textDark ? 'text-slate-900' : 'text-white'
                      }`}
                      style={{ backgroundColor: fuel.color }}
                    >
                      {fuel.shortName}
                    </span>
                    <span className="font-bold text-sm">{fuel.name}</span>
                  </div>
                  <span className="font-mono-num font-bold text-sm text-slate-700 dark:text-slate-300">
                    {fuel.price.toFixed(3)} €/l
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
