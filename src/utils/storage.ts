import { AVATAR_COLORS } from '../data/presets';
import type { Trip } from '../types/trip';

const STORAGE_KEY = 'organify_trips_v1';
const THEME_KEY = 'organify_theme_v1';

export function generateId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function loadTrips(): Trip[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveTrips(trips: Trip[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trips));
  } catch {
    // Ignore quota errors
  }
}

export function loadTheme(): 'light' | 'dark' {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Ignore
  }
  if (typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
}

export function saveTheme(theme: 'light' | 'dark'): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Ignore
  }
}

export function createEmptyTrip(
  name: string,
  destination: string,
  startDate = '',
  endDate = ''
): Trip {
  const now = new Date().toISOString();
  const firstPersonId = generateId();
  return {
    id: generateId(),
    name: name.trim() || 'Mi nuevo viaje',
    destination: destination.trim(),
    startDate,
    endDate,
    createdAt: now,
    updatedAt: now,
    people: [{ id: firstPersonId, name: 'Yo', color: AVATAR_COLORS[0] }],
    gasoline: {
      km: 0,
      roundTrip: true,
      consumption: 6.9,
      pricePerLiter: 1.416,
      passengers: 1,
      hasLuggage: false,
      tolls: 0,
      paidById: firstPersonId,
    },
    food: [],
    stay: [],
    activities: [],
  };
}

export function createDemoTrip(): Trip {
  const now = new Date().toISOString();
  const p1 = generateId();
  const p2 = generateId();
  const p3 = generateId();
  return {
    id: generateId(),
    name: 'Escapada a Asturias',
    destination: 'Ribadesella y Picos de Europa',
    startDate: '2026-07-10',
    endDate: '2026-07-13',
    createdAt: now,
    updatedAt: now,
    people: [
      { id: p1, name: 'Mario', color: AVATAR_COLORS[0] },
      { id: p2, name: 'Lucía', color: AVATAR_COLORS[1] },
      { id: p3, name: 'Carlos', color: AVATAR_COLORS[2] },
    ],
    gasoline: {
      km: 460,
      roundTrip: true,
      consumption: 6.9,
      pricePerLiter: 1.416,
      passengers: 3,
      hasLuggage: true,
      tolls: 14.5,
      paidById: p1,
    },
    food: [
      {
        id: generateId(),
        title: 'Compra supermercado (desayunos)',
        category: 'supermercado',
        amount: 48.6,
        paidById: p2,
        notes: 'Agua, fruta, café y bocadillos para ruta',
      },
      {
        id: generateId(),
        title: 'Sidrería en Ribadesella',
        category: 'restaurante',
        amount: 84.0,
        paidById: p3,
        notes: 'Cachopo y sidra',
      },
    ],
    stay: [
      {
        id: generateId(),
        name: 'Casa Rural El Mirador',
        nights: 3,
        pricePerNight: 110,
        paidById: p2,
        notes: 'Check-in 15:00, parking incluido',
      },
    ],
    activities: [
      {
        id: generateId(),
        title: 'Descenso del Sella en canoa',
        cost: 75,
        day: 'Día 2',
        done: false,
        paidById: p1,
        notes: '25€ por persona',
      },
      {
        id: generateId(),
        title: 'Ruta Lagos de Covadonga',
        cost: 27,
        day: 'Día 3',
        done: false,
        paidById: p3,
        notes: 'Bus lanzadera',
      },
    ],
  };
}

export function exportTripToJson(trip: Trip): void {
  const blob = new Blob([JSON.stringify(trip, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const slug = trip.name.toLowerCase().replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '');
  a.href = url;
  a.download = `organify-${slug || 'viaje'}.json`;
  a.click();
  URL.revokeObjectURL(url);
}
