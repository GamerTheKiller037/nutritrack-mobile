import { getAll, getOne, run } from '../db/database';
import { clearSession } from './sessionStore';

// Derecho de acceso (ARCO): exporta todos los datos del usuario.
export async function exportUserData(userId) {
  const user = await getOne('SELECT name, email, created_at FROM users WHERE id = ?', [userId]);
  const profile = await getOne(
    'SELECT sex, age, weight, height, activity, goal FROM profiles WHERE user_id = ?',
    [userId]
  );
  const consents = await getAll('SELECT notice_version, accepted_at FROM consents WHERE user_id = ?', [userId]);
  const entries = await getAll(
    'SELECT day, meal, name, grams, kcal, protein, carbs, fat FROM food_entries WHERE user_id = ? ORDER BY day',
    [userId]
  );
  return JSON.stringify({ user, profile, consents, entries }, null, 2);
}

// Derecho de cancelación (ARCO): borra la cuenta y, por CASCADE, todos sus datos.
export async function deleteAccount(userId) {
  await run('DELETE FROM users WHERE id = ?', [userId]);
  await clearSession();
}
