import { useRef, useState } from 'react';
import {
  Calendar,
  Compass,
  FolderOpen,
  MapPin,
  Moon,
  Plus,
  Sparkles,
  Sun,
  Trash2,
  Upload,
  Users,
  Copy,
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
      {/* Hero Banner */}
      <header className="lake-gradient text-white relative overflow-hidden">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 pb-10 sm:pb-12">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur flex items-center justify-center border border-white/25">
                <Compass className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-extrabold tracking-tight">ORGANIFY</span>
            </div>
            <button
              onClick={onToggleTheme}
              className="p-2.5 rounded-xl bg-white/15 hover:bg-white/25 transition-colors border border-white/20 cursor-pointer"
              title={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
              aria-label="Cambiar tema"
            >
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>

          <div className="mt-10 max-w-2xl">
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
              Planifica tus viajes y reparte cada gasto sin complicaciones.
            </h1>
            <p className="mt-3 text-sky-100 text-base sm:text-lg">
              Calcula gasolina por vehículo y combustible, controla comida, alojamiento y
              actividades, y ajusta cuentas con tu grupo. Todo guardado en tu navegador.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <button
                onClick={() => setShowNewModal(true)}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white text-sky-700 font-bold shadow-lg shadow-sky-950/20 hover:bg-sky-50 transition-all cursor-pointer"
              >
                <Plus className="w-5 h-5" />
                Nuevo viaje
              </button>

              <button
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/15 hover:bg-white/25 text-white font-semibold border border-white/25 backdrop-blur transition-all cursor-pointer"
              >
                <Upload className="w-5 h-5" />
                Importar JSON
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
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-900 font-bold shadow-lg shadow-amber-950/20 transition-all cursor-pointer"
                >
                  <Sparkles className="w-5 h-5" />
                  Probar viaje de ejemplo
                </button>
              )}
            </div>

            {importError && (
              <p className="mt-3 text-sm bg-red-500/20 border border-red-300/40 rounded-lg px-3 py-2 text-white">
                {importError}
              </p>
            )}
          </div>
        </div>
      </header>

      {/* Saved Trips Section ("Cargar viaje") */}
      <main className="relative z-10 flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 mt-6 sm:mt-8 pb-16">
        <section className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl shadow-slate-900/5 border border-slate-200 dark:border-slate-800 p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div className="flex items-center gap-2.5">
              <FolderOpen className="w-5 h-5 text-sky-600 dark:text-sky-400" />
              <h2 className="text-xl font-bold">Cargar viaje</h2>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                {trips.length}
              </span>
            </div>
            {trips.length > 0 && (
              <button
                onClick={onCreateDemo}
                className="text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Añadir viaje de ejemplo
              </button>
            )}
          </div>

          {trips.length === 0 ? (
            <div className="text-center py-12 px-4 rounded-xl border-2 border-dashed border-slate-200 dark:border-slate-800">
              <Compass className="w-12 h-12 mx-auto text-slate-300 dark:text-slate-700" />
              <h3 className="mt-3 text-lg font-semibold text-slate-700 dark:text-slate-300">
                Todavía no tienes viajes guardados
              </h3>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                Crea tu primer viaje para calcular el coste de gasolina, añadir comidas,
                alojamiento y actividades, o carga un ejemplo para ver cómo funciona.
              </p>
              <div className="mt-5 flex justify-center gap-3 flex-wrap">
                <button
                  onClick={() => setShowNewModal(true)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold text-sm transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Crear viaje
                </button>
                <button
                  onClick={onCreateDemo}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-semibold text-sm transition-colors cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  Cargar ejemplo
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {trips.map((trip) => {
                const summary = calculateTripSummary(trip);
                return (
                  <div
                    key={trip.id}
                    onClick={() => onOpenTrip(trip.id)}
                    className="group relative rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 hover:border-sky-400 dark:hover:border-sky-500 hover:bg-white dark:hover:bg-slate-800/80 p-5 transition-all cursor-pointer"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white truncate group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">
                          {trip.name}
                        </h3>
                        {trip.destination && (
                          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400 flex items-center gap-1 truncate">
                            <MapPin className="w-3.5 h-3.5 shrink-0" />
                            {trip.destination}
                          </p>
                        )}
                      </div>
                      <div className="text-right shrink-0">
                        <div className="font-mono-num text-lg font-bold text-sky-700 dark:text-sky-400">
                          {formatEuro(summary.grandTotal)}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 font-mono-num">
                          {formatEuro(summary.perPerson)} / pers.
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-200/80 dark:border-slate-700/60">
                      <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                        <span className="inline-flex items-center gap-1">
                          <Users className="w-3.5 h-3.5" />
                          {trip.people.length} {trip.people.length === 1 ? 'persona' : 'personas'}
                        </span>
                        {trip.startDate && (
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5" />
                            {trip.startDate}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => onDuplicateTrip(trip.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-sky-600 hover:bg-sky-50 dark:hover:bg-sky-950/60 transition-colors cursor-pointer"
                          title="Duplicar viaje"
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            if (window.confirm(`¿Eliminar el viaje "${trip.name}"?`)) {
                              onDeleteTrip(trip.id);
                            }
                          }}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/60 transition-colors cursor-pointer"
                          title="Eliminar viaje"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>

      <footer className="py-5 text-center text-xs text-slate-400 dark:text-slate-500">
        Organify Web · Datos guardados localmente en tu navegador (localStorage)
      </footer>

      {/* New Trip Modal */}
      {showNewModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowNewModal(false)}
        >
          <div
            className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-xl font-bold">Nuevo viaje</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Dale un nombre y destino a tu próxima aventura.
            </p>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Nombre del viaje *</label>
                <input
                  type="text"
                  required
                  autoFocus
                  placeholder="Ej: Roadtrip por el norte"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Destino</label>
                <input
                  type="text"
                  placeholder="Ej: Asturias, Cantabria..."
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1">Inicio</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Fin</label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewModal(false)}
                  className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl text-sm font-bold bg-sky-600 hover:bg-sky-700 text-white transition-colors cursor-pointer"
                >
                  Crear viaje
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
