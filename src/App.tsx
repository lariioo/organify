import { useEffect, useState } from 'react';
import { HomeView } from './components/HomeView';
import { TripWorkspace } from './components/TripWorkspace';
import type { Trip } from './types/trip';
import {
  createDemoTrip,
  createEmptyTrip,
  generateId,
  loadTheme,
  loadTrips,
  saveTheme,
  saveTrips,
} from './utils/storage';

export default function App() {
  const [trips, setTrips] = useState<Trip[]>(() => loadTrips());
  const [activeTripId, setActiveTripId] = useState<string | null>(null);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => loadTheme());

  useEffect(() => {
    saveTrips(trips);
  }, [trips]);

  useEffect(() => {
    saveTheme(theme);
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  const activeTrip = trips.find((t) => t.id === activeTripId) ?? null;

  const handleCreateTrip = (
    name: string,
    destination: string,
    startDate: string,
    endDate: string
  ) => {
    const newTrip = createEmptyTrip(name, destination, startDate, endDate);
    setTrips((prev) => [newTrip, ...prev]);
    setActiveTripId(newTrip.id);
  };

  const handleCreateDemo = () => {
    const demo = createDemoTrip();
    setTrips((prev) => [demo, ...prev]);
    setActiveTripId(demo.id);
  };

  const handleDeleteTrip = (id: string) => {
    setTrips((prev) => prev.filter((t) => t.id !== id));
    if (activeTripId === id) setActiveTripId(null);
  };

  const handleDuplicateTrip = (id: string) => {
    const original = trips.find((t) => t.id === id);
    if (!original) return;
    const now = new Date().toISOString();
    const copy: Trip = {
      ...structuredClone(original),
      id: generateId(),
      name: `${original.name} (copia)`,
      createdAt: now,
      updatedAt: now,
    };
    setTrips((prev) => [copy, ...prev]);
  };

  const handleImportTrip = (imported: Trip) => {
    const now = new Date().toISOString();
    const safeTrip: Trip = {
      ...imported,
      id: generateId(),
      createdAt: imported.createdAt || now,
      updatedAt: now,
    };
    setTrips((prev) => [safeTrip, ...prev]);
    setActiveTripId(safeTrip.id);
  };

  const handleUpdateTrip = (updated: Trip) => {
    setTrips((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
  };

  if (activeTrip) {
    return (
      <TripWorkspace
        trip={activeTrip}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        onBack={() => setActiveTripId(null)}
        onUpdateTrip={handleUpdateTrip}
      />
    );
  }

  return (
    <HomeView
      trips={trips}
      theme={theme}
      onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
      onCreateTrip={handleCreateTrip}
      onCreateDemo={handleCreateDemo}
      onOpenTrip={setActiveTripId}
      onDeleteTrip={handleDeleteTrip}
      onDuplicateTrip={handleDuplicateTrip}
      onImportTrip={handleImportTrip}
    />
  );
}
