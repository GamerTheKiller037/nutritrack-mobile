import { getOne, run, transaction } from '../db/database';
import { AppError } from '../utils/errors';
import { hashPassword, randomHex, safeEqual, sha256 } from '../utils/security';
import { cleanText, normalizeEmail, validateEmail, validateName, validatePassword, validateRegistration } from '../utils/validators';
import { signInCloudOnly } from './cloud/cloudAuth';
import { downloadBackup, downloadProfilePhoto } from './cloud/cloudBackup';
import { restoreBackup } from './accountService';
import { savePhoto } from './profileService';
import { NOTICE_VERSION } from '../constants/privacy';
import { clearSession, readSession, saveSession } from './sessionStore';

const MAX_ATTEMPTS = 5;
const LOCK_MS = 60 * 1000; // 1 minuto
const SESSION_MS = 7 * 24 * 60 * 60 * 1000; // 7 días
const GENERIC = 'Correo o contraseña incorrectos.'; // mensaje genérico: no revela si el correo existe

async function createSession(userId) {
  const token = await randomHex(32);
  const tokenHash = await sha256(token);
  await run('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)', [
    tokenHash,
    userId,
    Date.now() + SESSION_MS,
  ]);
  await saveSession({ userId, token }); // SecureStore (Keychain / Keystore)
}

async function createLocalUser(name, email, password) {
  const salt = await randomHex(16);
  const hash = await hashPassword(password, salt);
  const now = new Date().toISOString();

  try {
    return await transaction(async (db) => {
      const r = await db.runAsync(
        'INSERT INTO users (name, email, password_hash, salt, created_at) VALUES (?, ?, ?, ?, ?)',
        [name, email, hash, salt, now]
      );
      const id = r.lastInsertRowId;
      await db.runAsync(
        'INSERT INTO consents (user_id, notice_version, accepted_data, accepted_sensitive, accepted_at) VALUES (?, ?, ?, ?, ?)',
        [id, NOTICE_VERSION, 1, 1, now]
      );
      await db.runAsync(
        'INSERT INTO profiles (user_id, sex, age, weight, height, activity, goal, completed) VALUES (?, ?, ?, ?, ?, ?, ?, 0)',
        [id, 'M', 25, 70, 170, 1.375, 'maintain']
      );
      return id;
    });
  } catch (e) {
    if (String(e?.message).includes('UNIQUE')) throw new AppError('Ya existe una cuenta con ese correo.');
    throw e;
  }
}

export async function registerUser(input) {
  const errors = validateRegistration(input);
  if (Object.keys(errors).length) throw new AppError(Object.values(errors)[0], errors);

  const name = cleanText(input.name, 60);
  const email = normalizeEmail(input.email);

  if (await getOne('SELECT id FROM users WHERE email = ?', [email])) {
    throw new AppError('Ya existe una cuenta con ese correo.', { email: 'Correo ya registrado.' });
  }

  const userId = await createLocalUser(name, email, input.password);
  await createSession(userId);
  return { id: userId, name, email };
}

export async function loginUser({ email, password }) {
  const e = normalizeEmail(email);
  const pass = String(password ?? '');
  if (validateEmail(e) || validatePassword(pass)) {
    // Entrada con formato inválido (incluye intentos de inyección): se rechaza sin tocar la BD.
    throw new AppError(GENERIC);
  }

  const user = await getOne('SELECT * FROM users WHERE email = ?', [e]);
  if (!user) {
    // La cuenta no está en este teléfono (p. ej. se reinstaló la app): se intenta recuperar desde Firebase
    const recovered = await recoverFromCloud(e, pass);
    if (recovered) return recovered;
    throw new AppError(GENERIC);
  }

  if (user.locked_until > Date.now()) {
    const secs = Math.ceil((user.locked_until - Date.now()) / 1000);
    throw new AppError(`Demasiados intentos. Intenta de nuevo en ${secs} s.`);
  }

  const hash = await hashPassword(pass, user.salt);
  if (!safeEqual(hash, user.password_hash)) {
    const attempts = user.failed_attempts + 1;
    if (attempts >= MAX_ATTEMPTS) {
      await run('UPDATE users SET failed_attempts = 0, locked_until = ? WHERE id = ?', [Date.now() + LOCK_MS, user.id]);
    } else {
      await run('UPDATE users SET failed_attempts = ? WHERE id = ?', [attempts, user.id]);
    }
    throw new AppError(GENERIC);
  }

  await run('UPDATE users SET failed_attempts = 0, locked_until = 0 WHERE id = ?', [user.id]);
  await createSession(user.id);
  return { id: user.id, name: user.name, email: user.email };
}

// Recupera una cuenta que existe en Firebase Authentication pero no en la base local (SQLite).
// Crea el usuario local con la misma contraseña y restaura el respaldo y la foto si existen.
async function recoverFromCloud(email, password) {
  const cloud = await signInCloudOnly(email, password);
  if (!cloud) {
    await hashPassword(password, 'dummy-salt'); // iguala tiempos de respuesta
    return null;
  }
  let backup = null;
  try {
    backup = (await downloadBackup())?.data || null;
  } catch (e) {}
  const candidates = [cloud.displayName, backup?.name, 'Usuario NutriTrack'];
  const name = candidates.map((n) => cleanText(n, 60)).find((n) => n && !validateName(n));
  const userId = await createLocalUser(name, email, password);
  if (backup) {
    try {
      await restoreBackup(userId, backup);
    } catch (e) {}
  }
  try {
    const photo = await downloadProfilePhoto();
    if (photo) await savePhoto(userId, photo);
  } catch (e) {}
  await createSession(userId);
  return { id: userId, name, email, recovered: true };
}

export async function restoreSession() {
  await run('DELETE FROM sessions WHERE expires_at < ?', [Date.now()]);
  const s = await readSession();
  if (!s) return null;
  const tokenHash = await sha256(s.token);
  const user = await getOne(
    `SELECT u.id, u.name, u.email FROM sessions s
     JOIN users u ON u.id = s.user_id
     WHERE s.user_id = ? AND s.token_hash = ? AND s.expires_at > ?`,
    [s.userId, tokenHash, Date.now()]
  );
  if (!user) {
    await clearSession();
    return null;
  }
  return user;
}

export async function logoutUser() {
  const s = await readSession();
  if (s) await run('DELETE FROM sessions WHERE token_hash = ?', [await sha256(s.token)]);
  await clearSession();
}

export const getConsent = (userId) =>
  getOne('SELECT notice_version, accepted_at FROM consents WHERE user_id = ? ORDER BY id DESC LIMIT 1', [userId]);
