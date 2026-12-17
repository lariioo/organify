export interface CarPreset {
  id: string;
  name: string;
  consumption: number;
  description: string;
}

export interface FuelPreset {
  id: string;
  name: string;
  shortName: string;
  price: number;
  color: string;
  textDark?: boolean;
}

// Presets tomados directamente de CalculateGasolineScreen.java
export const CAR_PRESETS: CarPreset[] = [
  { id: 'utilitario', name: 'Utilitario', consumption: 4.6, description: 'Coche urbano pequeño' },
  { id: 'compacto', name: 'Compacto', consumption: 6.9, description: 'Turismo mediano' },
  { id: 'berlina', name: 'Berlina', consumption: 8.0, description: 'Sedán de carretera' },
  { id: 'familiar', name: 'Familiar', consumption: 8.3, description: 'Ranchera / maletero amplio' },
  { id: 'monovolumen', name: 'Monovolumen', consumption: 8.5, description: 'Hasta 7 plazas' },
  { id: 'suv', name: 'SUV', consumption: 8.6, description: 'Todocamino' },
  { id: 'furgoneta', name: 'Furgoneta', consumption: 9.8, description: 'Camper o carga' },
  { id: 'coupe', name: 'Coupé', consumption: 10.3, description: 'Deportivo' },
  { id: 'todoterreno', name: 'Todoterreno', consumption: 10.3, description: '4x4' },
];

// Presets y colores tomados de colors.xml y CalculateGasolineScreen.java
export const FUEL_PRESETS: FuelPreset[] = [
  { id: 'sinplomo95', name: 'Sin Plomo 95', shortName: '95', price: 1.416, color: '#01884D' },
  { id: 'sinplomo98', name: 'Sin Plomo 98', shortName: '98', price: 1.571, color: '#81C234' },
  { id: 'diesela', name: 'Diésel A', shortName: 'A', price: 1.268, color: '#212121' },
  { id: 'dieselaplus', name: 'Diésel A+', shortName: 'A+', price: 1.364, color: '#C89237' },
  { id: 'biodiesel', name: 'Biodiésel', shortName: 'BIO', price: 1.249, color: '#fdcd0d', textDark: true },
  { id: 'autogas', name: 'Autogás (GLP)', shortName: 'GLP', price: 0.762, color: '#FF790C' },
];

export const AVATAR_COLORS = [
  '#18181b',
  '#3f3f46',
  '#52525b',
  '#334155',
  '#475569',
  '#1e3a5f',
  '#365314',
  '#7c2d12',
];
