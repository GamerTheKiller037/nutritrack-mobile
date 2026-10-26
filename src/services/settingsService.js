import { getOne, run } from '../db/database';
import { AppError } from '../utils/errors';

// Lista blanca de claves permitidas
const KEYS = ['analytics_enabled', 'reminders_meals', 'reminders_water', 'last_backup'];
const check = (k) => {
  if (!KEYS.includes(k)) throw new AppError('Preferencia no válida.');
};

export async function getSetting(userId, key, fallback = null) {
  check(key);
  const r = await getOne('SELECT value FROM user_settings WHERE user_id = ? AND key = ?', [userId, key]);
  return r ? r.value : fallback;
}

export async function setSetting(userId, key, value) {
  check(key);
  await run(
    'INSERT INTO user_settings (user_id, key, value) VALUES (?, ?, ?) ON CONFLICT(user_id, key) DO UPDATE SET value = excluded.value',
    [userId, key, String(value).slice(0, 100)]
  );
}
