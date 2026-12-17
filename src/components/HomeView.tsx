import { useRef, useState } from 'react';
import {
  Calendar,
  Compass,
  Copy,
  MapPin,
  Moon,
  Plus,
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
    <div className="min-h-dvh flex flex-col">
      {/* Minimalist Top Bar */}
      <header className="bg-white dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-md bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 flex items-center justify-center">
              <Compass className="w-4 h-4" />
            </div>
            <span className="text-sm font-semibold tracking-tight">Organify</span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 transition-colors cursor-pointer"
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

            <button
              onClick={() => setShowNewModal(true)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-zinc-200 text-white dark:text-zinc-900 font-medium text-xs transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Nuevo viaje
            </button>

            <button
              onClick={onToggleTheme}
              className="p-1.5 rounded-md text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors cursor-pointer"
              title={theme === 'dark' ? 'Modo claro' : 'Modo oscuro'}
              aria-label="Cambiar tema"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-5 sm:py-7">
        {importError && (
          <p className="mb-4 text-xs bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 rounded-md px-3 py-2 text-red-700 dark:text-red-300">
            {importError}
          </p>
        )}

        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <h1 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Viajes guardados
            </h1>
            <span className="text-[11px] font-mono-num text-zinc-400 dark:text-zinc-500">
              ({trips.length})
            </span>
          </div>
          <button
            onClick={onCreateDemo}
            className="text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 underline underline-offset-2 cursor-pointer"
          >
            Cargar ejemplo
          </button>
        </div>

        {trips.length === 0 ? (
          <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 text-center py-10 px-4">
            <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
              No tienes ningún viaje creado
            </p>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400 max-w-xs mx-auto">
              Crea un viaje para calcular gasolina, registrar gastos y dividir cuentas entre el grupo.
            </p>
            <div className="mt-4 flex justify-center gap-2">
              <button
                onClick={() => setShowNewModal(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-zinc-200 text-white dark:text-zinc-900 font-medium text-xs transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Nuevo viaje
              </button>
              <button
                onClick={onCreateDemo}
                className="px-3.5 py-2 rounded-md border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-medium text-zinc-700 dark:text-zinc-300 transition-colors cursor-pointer"
              >
                Ver ejemplo
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {trips.map((trip) => {
              const summary = calculateTripSummary(trip);
              return (
                <div
                  key={trip.id}
                  onClick={() => onOpenTrip(trip.id)}
                  className="group rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-zinc-400 dark:hover:border-zinc-600 p-3.5 transition-colors cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                        {trip.name}
                      </h2>
                      {trip.destination && (
                        <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400 flex items-center gap-1 truncate">
                          <MapPin className="w-3 h-3 shrink-0" />
                          {trip.destination}
                        </p>
                      )}
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-mono-num text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                        {formatEuro(summary.grandTotal)}
                      </div>
                      <div className="text-[11px] text-zinc-400 font-mono-num">
                        {formatEuro(summary.perPerson)} / p
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2 pt-2.5 border-t border-zinc-100 dark:border-zinc-800">
                    <div className="flex items-center gap-3 text-[11px] text-zinc-500 dark:text-zinc-400">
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
                        className="p-1.5 rounded text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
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
                        className="p-1.5 rounded text-zinc-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors cursor-pointer"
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

      <footer className="py-3 text-center text-[11px] text-zinc-400 dark:text-zinc-600">
        Organify · Almacenamiento local
      </footer>

      {/* New Trip Modal */}
      {showNewModal && (
        <div
          className="fixed inset-0 z-50 bg-zinc-950/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setShowNewModal(false)}
        >
          <div
            className="w-full max-w-sm bg-white dark:bg-zinc-900 rounded-lg shadow-xl border border-zinc-200 dark:border-zinc-800 p-4 sm:p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-sm font-semibold">Nuevo viaje</h2>

            <form onSubmit={handleSubmit} className="mt-3.5 space-y-3">
              <div>
                <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                  Nombre *
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  placeholder="Ej: Escapada al norte"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-300"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                  Destino
                </label>
                <input
                  type="text"
                  placeholder="Ej: Asturias"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  className="w-full px-3 py-2 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-300"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                    Inicio
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                    Fin
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-300"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewModal(false)}
                  className="px-3 py-1.5 rounded-md text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-3.5 py-1.5 rounded-md text-xs font-medium bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-zinc-200 text-white dark:text-zinc-900 transition-colors cursor-pointer"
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
