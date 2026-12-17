export interface Person {
  id: string;
  name: string;
  color: string;
}

export interface GasolineData {
  km: number;
  roundTrip: boolean;
  consumption: number; // L/100km
  pricePerLiter: number; // €/L
  passengers: number;
  hasLuggage: boolean;
  tolls: number;
  paidById: string;
}

export type FoodCategory = 'restaurante' | 'supermercado' | 'cafe' | 'otro';

export interface FoodItem {
  id: string;
  title: string;
  category: FoodCategory;
  amount: number;
  paidById: string;
  notes?: string;
}

export interface StayItem {
  id: string;
  name: string;
  nights: number;
  pricePerNight: number;
  paidById: string;
  notes?: string;
}

export interface ActivityItem {
  id: string;
  title: string;
  cost: number;
  day?: string;
  done: boolean;
  paidById: string;
  notes?: string;
}

export interface Trip {
  id: string;
  name: string;
  destination: string;
  startDate: string;
  endDate: string;
  createdAt: string;
  updatedAt: string;
  people: Person[];
  gasoline: GasolineData;
  food: FoodItem[];
  stay: StayItem[];
  activities: ActivityItem[];
}

export type TripTab = 'summary' | 'gasoline' | 'food' | 'stay' | 'activities' | 'group';
