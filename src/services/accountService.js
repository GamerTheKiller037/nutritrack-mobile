import { getAll, getOne, run } from '../db/database';
import { cloudConfigured } from '../config/env';
import { clearSession } from './sessionStore';
import { addEntry } from './entriesService';
import { saveProfile } from './profileService';
import { deleteCloudAccount } from './cloud/cloudAuth';
import { deleteCloudBackup, deleteProfilePhoto } from './cloud/cloudBackup';
import { cancelAllReminders } from './notificationService';
import { AppError } from '../utils/errors';

// Derecho de acceso (ARCO): exporta todos los datos del usuario.
export async function exportUserData(userId) {
  const user = await getOne('SELECT name, email, created_at FROM users WHERE id = ?', [userId]);
  const profile = await getOne('SELECT sex, age, weight, height, activity, goal FROM profiles WHERE user_id = ?', [userId]);
  const consents = await getAll('SELECT notice_version, accepted_at FROM consents WHERE user_id = ?', [userId]);
  const entries = await getAll(
    'SELECT day, meal, name, grams, kcal, protein, carbs, fat FROM food_entries WHERE user_id = ? ORDER BY day',
    [userId]
  );
  const steps = await getAll('SELECT day, steps FROM daily_steps WHERE user_id = ? ORDER BY day', [userId]);
  return JSON.stringify({ user, profile, consents, entries, steps }, null, 2);
}

// Datos que se envían a Cloud Firestore (sin contraseñas ni identificadores locales)
export async function buildBackup(userId) {
  const profile = await getOne('SELECT sex, age, weight, height, activity, goal FROM profiles WHERE user_id = ?', [userId]);
  const entries = await getAll(
    'SELECT day, meal, name, grams, kcal, protein, carbs, fat FROM food_entries WHERE user_id = ? ORDER BY day DESC, created_at DESC LIMIT 2500',
    [userId]
  );
  const user = await getOne('SELECT name FROM users WHERE id = ?', [userId]);
  return { version: 1, createdAt: new Date().toISOString(), name: user?.name || '', profile, entries };
}

// Los datos de la nube son NO confiables: se validan igual que una entrada del usuario.
export async function restoreBackup(userId, data) {
  if (!data || data.version !== 1 || !Array.isArray(data.entries) || data.entries.length > 2500) {
    throw new AppError('El respaldo no tiene un formato válido.');
  }
  if (data.profile) {
    try {
      await saveProfile(userId, data.profile);
    } catch (e) {}
  }
  await run('DELETE FROM food_entries WHERE user_id = ?', [userId]);
  let restored = 0;
  for (const e of data.entries.slice().reverse()) {
    try {
      await addEntry(userId, e.day, e);
      restored++;
    } catch (err) {}
  }
  return { restored, skipped: data.entries.length - restored };
}

// Derecho de cancelación (ARCO): borra la cuenta local, sus datos y la copia en la nube.
export async function deleteAccount(userId) {
  if (cloudConfigured) {
    try {
      await deleteCloudBackup();
      await deleteProfilePhoto().catch(() => {});
      await deleteCloudAccount();
    } catch (e) {
      // Mejor esfuerzo: si no hay conexión, el borrado local continúa
    }
  }
  await cancelAllReminders().catch(() => {});
  await run('DELETE FROM users WHERE id = ?', [userId]);
  await clearSession();
}
