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
      {/* Compact Header */}
      <header className="lake-gradient text-white">
        <div className="max-w-5xl mx-auto px-3 sm:px-6 pt-3 pb-1.5">
          {/* Top row */}
          <div className="flex items-center justify-between gap-2">
            <button
              onClick={onBack}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-semibold transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Viajes
            </button>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => exportTripToJson(trip)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-semibold transition-colors cursor-pointer"
                title="Exportar viaje como JSON"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Exportar</span>
              </button>
              <button
                onClick={onToggleTheme}
                className="p-1.5 rounded-lg bg-white/15 hover:bg-white/25 transition-colors cursor-pointer"
                aria-label="Cambiar tema"
              >
                {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          {/* Title + Totals */}
          <div className="mt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="min-w-0">
              <input
                type="text"
                value={trip.name}
                onChange={(e) => patchTrip({ name: e.target.value })}
                aria-label="Nombre del viaje"
                className="bg-transparent text-lg sm:text-xl font-extrabold tracking-tight text-white placeholder-sky-200 focus:outline-none focus:bg-white/10 rounded px-1 -mx-1 w-full"
              />
              <div className="flex items-center gap-1 text-sky-100/90 text-xs">
                <MapPin className="w-3 h-3 shrink-0" />
                <input
                  type="text"
                  value={trip.destination}
                  placeholder="Añadir destino..."
                  onChange={(e) => patchTrip({ destination: e.target.value })}
                  aria-label="Destino"
                  className="bg-transparent text-sky-100 placeholder-sky-200/70 focus:outline-none focus:bg-white/10 rounded px-1 -mx-1 w-full max-w-xs"
                />
              </div>
            </div>

            <div className="flex items-center gap-3 bg-white/15 rounded-xl px-3 py-2 border border-white/15 shrink-0 self-start sm:self-auto">
              <div>
                <div className="text-[10px] uppercase tracking-wider text-sky-100/80 font-semibold leading-none">
                  Total
                </div>
                <div className="font-mono-num text-base sm:text-lg font-extrabold mt-0.5 leading-none">
                  {formatEuro(summary.grandTotal)}
                </div>
              </div>
              <div className="h-6 w-px bg-white/25" />
              <div>
                <div className="text-[10px] uppercase tracking-wider text-sky-100/80 font-semibold leading-none">
                  Por persona
                </div>
                <div className="font-mono-num text-base sm:text-lg font-extrabold mt-0.5 leading-none">
                  {formatEuro(summary.perPerson)}
                </div>
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="tabs-scroll mt-3 flex gap-1 overflow-x-auto pb-2.5 -mx-1 px-1">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-white text-sky-700 shadow-sm'
                      : 'text-sky-100 hover:bg-white/15'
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
