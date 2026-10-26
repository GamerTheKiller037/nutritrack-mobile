import { getAll, run } from '../db/database';
import { MEAL_KEYS } from '../constants/options';
import { AppError } from '../utils/errors';
import { cleanText } from '../utils/validators';
import { isDayKey, lastDays } from '../utils/date';

function limit(v, max, label) {
  const n = Number(v);
  if (!Number.isFinite(n) || n < 0 || n > max) throw new AppError(`${label} fuera de rango.`);
  return Math.round(n * 10) / 10;
}

function sanitize(e) {
  const name = cleanText(e.name, 80);
  if (!name) throw new AppError('Escribe el nombre del alimento.');
  if (!MEAL_KEYS.includes(e.meal)) throw new AppError('Tiempo de comida inválido.');
  return {
    name,
    meal: e.meal,
    grams: limit(e.grams, 5000, 'Gramos'),
    kcal: limit(e.kcal, 10000, 'Calorías'),
    protein: limit(e.protein, 1000, 'Proteína'),
    carbs: limit(e.carbs, 1000, 'Carbohidratos'),
    fat: limit(e.fat, 1000, 'Grasas'),
  };
}

export async function addEntry(userId, day, entry) {
  if (!isDayKey(day)) throw new AppError('Fecha inválida.');
  const v = sanitize(entry);
  await run(
    `INSERT INTO food_entries (user_id, day, meal, name, grams, kcal, protein, carbs, fat, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [userId, day, v.meal, v.name, v.grams, v.kcal, v.protein, v.carbs, v.fat, Date.now()]
  );
}

export const listByDay = (userId, day) =>
  getAll('SELECT * FROM food_entries WHERE user_id = ? AND day = ? ORDER BY created_at', [userId, day]);

// La condición user_id evita borrar registros de otro usuario (control de acceso)
export const deleteEntry = (userId, id) =>
  run('DELETE FROM food_entries WHERE id = ? AND user_id = ?', [Number(id), userId]);

export async function weeklyTotals(userId) {
  const days = lastDays(7);
  const rows = await getAll(
    'SELECT day, SUM(kcal) AS kcal FROM food_entries WHERE user_id = ? AND day >= ? GROUP BY day',
    [userId, days[0].key]
  );
  const map = Object.fromEntries(rows.map((r) => [r.day, r.kcal]));
  return days.map((d) => ({ ...d, kcal: map[d.key] || 0 }));
}

export async function recentFoods(userId, max = 6) {
  const rows = await getAll(
    `SELECT name, MAX(created_at) AS last, kcal * 100.0 / grams AS kcal100,
            protein * 100.0 / grams AS protein100, carbs * 100.0 / grams AS carbs100, fat * 100.0 / grams AS fat100
     FROM food_entries WHERE user_id = ? AND grams > 0 GROUP BY name ORDER BY last DESC LIMIT ?`,
    [userId, max]
  );
  return rows.map((r) => ({
    id: `recent-${r.name}`,
    name: r.name,
    kcal: Math.round(r.kcal100),
    protein: Math.round(r.protein100 * 10) / 10,
    carbs: Math.round(r.carbs100 * 10) / 10,
    fat: Math.round(r.fat100 * 10) / 10,
  }));
}
