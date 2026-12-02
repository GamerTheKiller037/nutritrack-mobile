import { getAll, getOne, run } from '../db/database';
import { isDayKey, lastDays } from '../utils/date';

const MAX_STEPS = 200000; // tope de validación por día

// Pasos por día: un registro por usuario y fecha (consultas parametrizadas)
export async function getDaySteps(userId, day) {
  if (!isDayKey(day)) return 0;
  const r = await getOne('SELECT steps FROM daily_steps WHERE user_id = ? AND day = ?', [userId, day]);
  return r ? r.steps : 0;
}

export async function saveDaySteps(userId, day, steps) {
  const n = Math.round(Number(steps));
  if (!isDayKey(day) || !Number.isFinite(n) || n < 0 || n > MAX_STEPS) return;
  await run(
    'INSERT INTO daily_steps (user_id, day, steps) VALUES (?, ?, ?) ON CONFLICT(user_id, day) DO UPDATE SET steps = excluded.steps',
    [userId, day, n]
  );
}

export async function weeklySteps(userId) {
  const days = lastDays(7);
  const rows = await getAll('SELECT day, steps FROM daily_steps WHERE user_id = ? AND day >= ?', [userId, days[0].key]);
  const map = Object.fromEntries(rows.map((r) => [r.day, r.steps]));
  return days.map((d) => ({ ...d, steps: map[d.key] || 0 }));
}
