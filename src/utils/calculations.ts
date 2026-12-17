import type { GasolineData, Trip } from '../types/trip';

export interface GasolineSummary {
  effectiveKm: number;
  litersUsed: number;
  fuelCost: number;
  extraCost: number;
  tolls: number;
  total: number;
  perPerson: number;
}

/**
 * Replica la fórmula de FinalGasolineCostScreen.java:
 * gasolina_usada = distancia_kilometros * litros_gasolina / 100
 * total_gasolina = gasolina_usada * precio_gasolina
 * extra = (0.33 + (equipaje ? 0.04 : 0)) * pasajeros
 */
export function calculateGasoline(gas: GasolineData): GasolineSummary {
  const effectiveKm = Math.max(0, gas.km) * (gas.roundTrip ? 2 : 1);
  const consumption = Math.max(0, gas.consumption);
  const pricePerLiter = Math.max(0, gas.pricePerLiter);
  const passengers = Math.max(1, gas.passengers);
  const tolls = Math.max(0, gas.tolls || 0);

  const litersUsed = (effectiveKm * consumption) / 100;
  const fuelCost = litersUsed * pricePerLiter;
  const extraPerPerson = effectiveKm > 0 ? 0.33 + (gas.hasLuggage ? 0.04 : 0) : 0;
  const extraCost = extraPerPerson * passengers;
  const total = fuelCost + extraCost + tolls;
  const perPerson = total / passengers;

  return {
    effectiveKm,
    litersUsed,
    fuelCost,
    extraCost,
    tolls,
    total,
    perPerson,
  };
}

export interface Settlement {
  fromId: string;
  fromName: string;
  toId: string;
  toName: string;
  amount: number;
}

export interface TripSummary {
  gasolineTotal: number;
  foodTotal: number;
  stayTotal: number;
  activitiesTotal: number;
  grandTotal: number;
  perPerson: number;
  paidByPerson: Record<string, number>;
  balanceByPerson: Record<string, number>;
  settlements: Settlement[];
}

export function calculateTripSummary(trip: Trip): TripSummary {
  const gasSummary = calculateGasoline(trip.gasoline);
  const gasolineTotal = gasSummary.total;
  const foodTotal = trip.food.reduce((acc, item) => acc + Math.max(0, item.amount), 0);
  const stayTotal = trip.stay.reduce(
    (acc, item) => acc + Math.max(0, item.nights) * Math.max(0, item.pricePerNight),
    0
  );
  const activitiesTotal = trip.activities.reduce((acc, item) => acc + Math.max(0, item.cost), 0);
  const grandTotal = gasolineTotal + foodTotal + stayTotal + activitiesTotal;

  const peopleCount = Math.max(1, trip.people.length);
  const perPerson = grandTotal / peopleCount;

  const paidByPerson: Record<string, number> = {};
  for (const p of trip.people) {
    paidByPerson[p.id] = 0;
  }

  const defaultPayerId = trip.people[0]?.id;
  const addPaid = (payerId: string | undefined, amount: number) => {
    if (amount <= 0) return;
    const target = payerId && payerId in paidByPerson ? payerId : defaultPayerId;
    if (target) {
      paidByPerson[target] += amount;
    }
  };

  addPaid(trip.gasoline.paidById, gasolineTotal);
  for (const item of trip.food) addPaid(item.paidById, Math.max(0, item.amount));
  for (const item of trip.stay) addPaid(item.paidById, Math.max(0, item.nights) * Math.max(0, item.pricePerNight));
  for (const item of trip.activities) addPaid(item.paidById, Math.max(0, item.cost));

  const balanceByPerson: Record<string, number> = {};
  for (const p of trip.people) {
    balanceByPerson[p.id] = paidByPerson[p.id] - perPerson;
  }

  // Greedy settlement algorithm
  const debtors = trip.people
    .map((p) => ({ id: p.id, name: p.name, amount: -balanceByPerson[p.id] }))
    .filter((d) => d.amount > 0.01)
    .sort((a, b) => b.amount - a.amount);

  const creditors = trip.people
    .map((p) => ({ id: p.id, name: p.name, amount: balanceByPerson[p.id] }))
    .filter((c) => c.amount > 0.01)
    .sort((a, b) => b.amount - a.amount);

  const settlements: Settlement[] = [];
  let i = 0;
  let j = 0;
  while (i < debtors.length && j < creditors.length) {
    const amount = Math.min(debtors[i].amount, creditors[j].amount);
    if (amount > 0.01) {
      settlements.push({
        fromId: debtors[i].id,
        fromName: debtors[i].name,
        toId: creditors[j].id,
        toName: creditors[j].name,
        amount,
      });
    }
    debtors[i].amount -= amount;
    creditors[j].amount -= amount;
    if (debtors[i].amount <= 0.01) i++;
    if (creditors[j].amount <= 0.01) j++;
  }

  return {
    gasolineTotal,
    foodTotal,
    stayTotal,
    activitiesTotal,
    grandTotal,
    perPerson,
    paidByPerson,
    balanceByPerson,
    settlements,
  };
}

export function formatEuro(value: number): string {
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}
