import { Coffee, Utensils, Moon, Cookie } from 'lucide-react-native';

export const MEALS = [
  { key: 'Desayuno', icon: Coffee },
  { key: 'Comida', icon: Utensils },
  { key: 'Cena', icon: Moon },
  { key: 'Snack', icon: Cookie },
];
export const MEAL_KEYS = MEALS.map((m) => m.key);

export const ACTIVITY_LEVELS = [
  { label: 'Sedentario', value: 1.2 },
  { label: 'Ligero', value: 1.375 },
  { label: 'Moderado', value: 1.55 },
  { label: 'Intenso', value: 1.725 },
];
export const ACTIVITY_VALUES = ACTIVITY_LEVELS.map((a) => a.value);

export const GOALS = [
  { key: 'lose', label: 'Perder grasa' },
  { key: 'maintain', label: 'Mantener peso' },
  { key: 'gain', label: 'Ganar músculo' },
];
export const GOAL_KEYS = GOALS.map((g) => g.key);

export const DAILY_STEP_GOAL = 8000;
export const KCAL_PER_STEP = 0.04;
