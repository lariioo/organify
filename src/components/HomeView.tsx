import { useRef, useState } from 'react';
import {
  Calendar,
  Compass,
  Copy,
  MapPin,
  Moon,
  Plus,
  Sparkles,
  Sun,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import type { Trip } from '../types/trip';
import { calculateTripSummary, formatEuro } from '../utils/calculations';

interface HomeViewProps {
  trips: Trip[];
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onCreateTrip: (name: string, destination: string, startDate: string, endDate: string) => void;
  onCreateDemo: () => void;
  onOpenTrip: (id: string) => void;
  onDeleteTrip: (id: string) => void;
  onDuplicateTrip: (id: string) => void;
  onImportTrip: (trip: Trip) => void;
}

export function HomeView({
  trips,
  theme,
  onToggleTheme,
  onCreateTrip,
  onCreateDemo,
  onOpenTrip,
  onDeleteTrip,
  onDuplicateTrip,
  onImportTrip,
}: HomeViewProps) {
  const [showNewModal, setShowNewModal] = useState(false);
  const [name, setName] = useState('');
  const [destination, setDestination] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [importError, setImportError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onCreateTrip(name, destination, startDate, endDate);
    setName('');
    setDestination('');
    setStartDate('');
    setEndDate('');
    setShowNewModal(false);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError('');
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as Trip;
        if (!parsed || typeof parsed.name !== 'string' || !Array.isArray(parsed.people)) {
          throw new Error('Formato inválido');
        }
        onImportTrip(parsed);
      } catch {
        setImportError('El archivo JSON no tiene un formato válido de Organify.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Compact Header */}
      <header className="lake-gradient text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4 sm:py-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center border border-white/20">
                <Compass className="w-4 h-4 text-white" />
              </div>
              <div>
                <span className="text-base font-extrabold tracking-tight block leading-none">
                  ORGANIFY
                </span>
                <span className="text-[11px] text-sky-100/90">Viajes y gastos compartidos</span>
              </div>
            </div>

            <button
              onClick={onToggleTheme}
              className="p-2 rounded-lg bg-white/15 hover:bg-white/25 transition-colors border border-white/15 cursor-pointer"
              title={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
              aria-label="Cambiar tema"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button
              onClick={() => setShowNewModal(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white text-sky-700 font-semibold text-sm hover:bg-sky-50 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Nuevo viaje
            </button>

            <button
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/15 hover:bg-white/25 text-white font-medium text-sm border border-white/20 transition-colors cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              Importar
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={handleFileChange}
            />

            {trips.length === 0 && (
              <button
                onClick={onCreateDemo}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-900 font-semibold text-sm transition-colors cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Ejemplo
              </button>
            )}
          </div>

          {importError && (
            <p className="mt-2.5 text-xs bg-red-500/20 border border-red-300/40 rounded-lg px-3 py-1.5 text-white">
              {importError}
            </p>
          )}
        </div>
      </header>

      {/* Saved Trips List */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-5 sm:py-6">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Mis viajes
            </h2>
            <span className="text-xs font-mono-num font-semibold px-2 py-0.5 rounded-full bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              {trips.length}
            </span>
          </div>
          {trips.length > 0 && (
            <button
              onClick={onCreateDemo}
              className="text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <Sparkles className="w-3 h-3" />
              Añadir ejemplo
            </button>
          )}
        </div>

        {trips.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-dashed border-slate-300 dark:border-slate-800 text-center py-9 px-4">
            <Compass className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-700" />
            <p className="mt-2.5 text-sm font-semibold text-slate-700 dark:text-slate-300">
              No hay viajes guardados
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 max-w-xs mx-auto">
              Crea un viaje nuevo para calcular gasolina, comidas, alojamiento y repartir gastos.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {trips.map((trip) => {
              const summary = calculateTripSummary(trip);
              return (
                <div
                  key={trip.id}
                  onClick={() => onOpenTrip(trip.id)}
                  className="group rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-sky-400 dark:hover:border-sky-500 p-3.5 transition-colors cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">
                        {trip.name}
                      </h3>
                      {trip.destination && (
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 truncate">
                          <MapPin className="w-3 h-3 shrink-0" />
                          {trip.destination}
                        </p>
                      )}
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-mono-num text-sm font-bold text-sky-700 dark:text-sky-400">
                        {formatEuro(summary.grandTotal)}
                      </div>
                      <div className="text-[11px] text-slate-400 font-mono-num">
                        {formatEuro(summary.perPerson)} / p
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2 pt-2.5 border-t border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <Users className="w-3 h-3" />
                        {trip.people.length}
                      </span>
                      {trip.startDate && (
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {trip.startDate}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-0.5" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => onDuplicateTrip(trip.id)}
                        className="p-1.5 rounded-md text-slate-400 hover:text-sky-600 hover:bg-sky-50 dark:hover:bg-sky-950/60 transition-colors cursor-pointer"
                        title="Duplicar viaje"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          if (window.confirm(`¿Eliminar el viaje "${trip.name}"?`)) {
                            onDeleteTrip(trip.id);
                          }
                        }}
                        className="p-1.5 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/60 transition-colors cursor-pointer"
                        title="Eliminar viaje"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <footer className="py-4 text-center text-[11px] text-slate-400 dark:text-slate-500">
        Organify · Guardado local en tu navegador
      </footer>

      {/* New Trip Modal */}
      {showNewModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowNewModal(false)}
        >
          <div
            className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-base font-bold">Nuevo viaje</h2>

            <form onSubmit={handleSubmit} className="mt-3.5 space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  Nombre *
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  placeholder="Ej: Roadtrip por el norte"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  Destino
                </label>
                <input
                  type="text"
                  placeholder="Ej: Asturias, Cantabria..."
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    Inicio
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    Fin
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewModal(false)}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg text-xs font-bold bg-sky-600 hover:bg-sky-700 text-white transition-colors cursor-pointer"
                >
                  Crear
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
