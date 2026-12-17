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
  { id: 'stay', label: 'Alojamiento', icon: BedDouble },
  { id: 'activities', label: 'Actividades', icon: Compass },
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
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="lake-gradient text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-6">
          <div className="flex items-center justify-between gap-3">
            <button
              onClick={onBack}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-sm font-semibold transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Mis viajes
            </button>

            <div className="flex items-center gap-2">
              <button
                onClick={() => exportTripToJson(trip)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                title="Exportar viaje como JSON"
              >
                <Download className="w-4 h-4" />
                <span className="hidden sm:inline">Exportar</span>
              </button>
              <button
                onClick={onToggleTheme}
                className="p-2 rounded-xl bg-white/15 hover:bg-white/25 transition-colors cursor-pointer"
                aria-label="Cambiar tema"
              >
                {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="mt-5 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="min-w-0">
              <input
                type="text"
                value={trip.name}
                onChange={(e) => patchTrip({ name: e.target.value })}
                aria-label="Nombre del viaje"
                className="bg-transparent text-2xl sm:text-3xl font-extrabold tracking-tight text-white placeholder-sky-200 focus:outline-none focus:bg-white/10 rounded-lg px-1 -mx-1 w-full"
              />
              <div className="mt-1 flex items-center gap-1.5 text-sky-100 text-sm">
                <MapPin className="w-4 h-4 shrink-0" />
                <input
                  type="text"
                  value={trip.destination}
                  placeholder="Añadir destino..."
                  onChange={(e) => patchTrip({ destination: e.target.value })}
                  aria-label="Destino"
                  className="bg-transparent text-sky-100 placeholder-sky-200/70 focus:outline-none focus:bg-white/10 rounded px-1 -mx-1 w-full max-w-sm"
                />
              </div>
            </div>

            <div className="flex items-center gap-4 bg-white/15 backdrop-blur rounded-2xl px-4 py-3 border border-white/20 shrink-0">
              <div>
                <div className="text-[11px] uppercase tracking-wider text-sky-100 font-semibold">
                  Total viaje
                </div>
                <div className="font-mono-num text-xl sm:text-2xl font-extrabold">
                  {formatEuro(summary.grandTotal)}
                </div>
              </div>
              <div className="h-9 w-px bg-white/25" />
              <div>
                <div className="text-[11px] uppercase tracking-wider text-sky-100 font-semibold">
                  Por persona
                </div>
                <div className="font-mono-num text-xl sm:text-2xl font-extrabold">
                  {formatEuro(summary.perPerson)}
                </div>
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="mt-6 flex gap-1.5 overflow-x-auto pb-1">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-all cursor-pointer ${
                    isActive
                      ? 'bg-white text-sky-700 shadow-md'
                      : 'text-sky-100 hover:bg-white/15'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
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
