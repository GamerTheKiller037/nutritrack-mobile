// Mifflin-St Jeor + ajuste por objetivo
export function calcNeeds({ sex, age, weight, height, activity, goal }) {
  const bmr = 10 * weight + 6.25 * height - 5 * age + (sex === 'M' ? 5 : -161);
  const tdee = bmr * activity;
  const target = Math.round(goal === 'lose' ? tdee - 500 : goal === 'gain' ? tdee + 300 : tdee);
  const protein = Math.round(weight * (goal === 'maintain' ? 1.6 : 2));
  const fat = Math.round((target * 0.25) / 9);
  const carbs = Math.max(0, Math.round((target - protein * 4 - fat * 9) / 4));
  return { bmr: Math.round(bmr), tdee: Math.round(tdee), target, protein, fat, carbs };
}

export const sumEntries = (list = []) =>
  list.reduce(
    (s, e) => ({ kcal: s.kcal + e.kcal, protein: s.protein + e.protein, carbs: s.carbs + e.carbs, fat: s.fat + e.fat }),
    { kcal: 0, protein: 0, carbs: 0, fat: 0 }
  );

export function defaultMeal() {
  const h = new Date().getHours();
  if (h < 11) return 'Desayuno';
  if (h < 16) return 'Comida';
  if (h < 21) return 'Cena';
  return 'Snack';
}

export const round1 = (n) => Math.round(n * 10) / 10;
