import { useState } from 'react';
import {
  ArrowLeft,
  BedDouble,
  Compass,
  Download,
  Fuel,
  LayoutDashboard,
  MapPin,
  Moon,
  Sun,
  Users,
  Utensils,
} from 'lucide-react';
import type { Trip, TripTab } from '../types/trip';
import { calculateTripSummary, formatEuro } from '../utils/calculations';
import { exportTripToJson } from '../utils/storage';
import { ActivitiesPanel } from './ActivitiesPanel';
import { FoodPanel } from './FoodPanel';
import { GasolinePanel } from './GasolinePanel';
import { GroupPanel } from './GroupPanel';
import { StayPanel } from './StayPanel';
import { SummaryPanel } from './SummaryPanel';

interface TripWorkspaceProps {
  trip: Trip;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onBack: () => void;
  onUpdateTrip: (updated: Trip) => void;
}

const TABS: { id: TripTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'summary', label: 'Resumen', icon: LayoutDashboard },
  { id: 'gasoline', label: 'Gasolina', icon: Fuel },
  { id: 'food', label: 'Comida', icon: Utensils },
  { id: 'stay', label: 'Estancia', icon: BedDouble },
  { id: 'activities', label: 'Planes', icon: Compass },
  { id: 'group', label: 'Grupo', icon: Users },
];

export function TripWorkspace({
  trip,
  theme,
  onToggleTheme,
  onBack,
  onUpdateTrip,
}: TripWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<TripTab>('summary');
  const summary = calculateTripSummary(trip);

  const patchTrip = (patch: Partial<Trip>) => {
    onUpdateTrip({
      ...trip,
      ...patch,
      updatedAt: new Date().toISOString(),
    });
  };

  return (
    <div className="min-h-dvh flex flex-col">
      {/* Clean Flat Header */}
      <header className="bg-white dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800">
        <div className="max-w-5xl mx-auto px-3 sm:px-6 pt-3">
          {/* Top bar */}
          <div className="flex items-center justify-between gap-2">
            <button
              onClick={onBack}
              className="inline-flex items-center gap-1.5 px-2 py-1 -ml-2 rounded-md text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Viajes
            </button>

            <div className="flex items-center gap-1">
              <button
                onClick={() => exportTripToJson(trip)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 transition-colors cursor-pointer"
                title="Exportar viaje como JSON"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Exportar</span>
              </button>
              <button
                onClick={onToggleTheme}
                className="p-1.5 rounded-md text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors cursor-pointer"
                aria-label="Cambiar tema"
              >
                {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Title + Compact Totals */}
          <div className="mt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="min-w-0">
              <input
                type="text"
                value={trip.name}
                onChange={(e) => patchTrip({ name: e.target.value })}
                aria-label="Nombre del viaje"
                className="bg-transparent text-base sm:text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:bg-zinc-100 dark:focus:bg-zinc-900 rounded px-1 -mx-1 w-full"
              />
              <div className="flex items-center gap-1 text-zinc-500 dark:text-zinc-400 text-xs">
                <MapPin className="w-3 h-3 shrink-0" />
                <input
                  type="text"
                  value={trip.destination}
                  placeholder="Añadir destino..."
                  onChange={(e) => patchTrip({ destination: e.target.value })}
                  aria-label="Destino"
                  className="bg-transparent text-zinc-500 dark:text-zinc-400 placeholder-zinc-400 focus:outline-none focus:bg-zinc-100 dark:focus:bg-zinc-900 rounded px-1 -mx-1 w-full max-w-xs"
                />
              </div>
            </div>

            <div className="flex items-center gap-4 text-xs shrink-0 self-start sm:self-auto py-1">
              <div>
                <span className="text-zinc-400 dark:text-zinc-500 block text-[10px] uppercase tracking-wider">
                  Total
                </span>
                <span className="font-mono-num text-sm sm:text-base font-semibold text-zinc-900 dark:text-zinc-100">
                  {formatEuro(summary.grandTotal)}
                </span>
              </div>
              <div className="h-6 w-px bg-zinc-200 dark:bg-zinc-800" />
              <div>
                <span className="text-zinc-400 dark:text-zinc-500 block text-[10px] uppercase tracking-wider">
                  Por persona
                </span>
                <span className="font-mono-num text-sm sm:text-base font-semibold text-zinc-900 dark:text-zinc-100">
                  {formatEuro(summary.perPerson)}
                </span>
              </div>
            </div>
          </div>

          {/* Underline Navigation Tabs */}
          <nav className="tabs-scroll mt-2.5 flex gap-1 overflow-x-auto pb-2 -mx-1 px-1">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-3 sm:px-6 py-4 sm:py-6">
        {activeTab === 'summary' && (
          <SummaryPanel trip={trip} summary={summary} onSelectTab={setActiveTab} />
        )}
        {activeTab === 'gasoline' && (
          <GasolinePanel
            gasoline={trip.gasoline}
            people={trip.people}
            onChange={(gasoline) => patchTrip({ gasoline })}
          />
        )}
        {activeTab === 'food' && (
          <FoodPanel
            items={trip.food}
            people={trip.people}
            onChange={(food) => patchTrip({ food })}
          />
        )}
        {activeTab === 'stay' && (
          <StayPanel
            items={trip.stay}
            people={trip.people}
            onChange={(stay) => patchTrip({ stay })}
          />
        )}
        {activeTab === 'activities' && (
          <ActivitiesPanel
            items={trip.activities}
            people={trip.people}
            onChange={(activities) => patchTrip({ activities })}
          />
        )}
        {activeTab === 'group' && (
          <GroupPanel
            people={trip.people}
            summary={summary}
            onChange={(people) => patchTrip({ people })}
          />
        )}
      </main>
    </div>
  );
}
