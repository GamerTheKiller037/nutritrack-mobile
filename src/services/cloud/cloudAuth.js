import { ENV, cloudConfigured } from '../../config/env';
import { AppError } from '../../utils/errors';
import { secureStore } from '../sessionStore';

const KEY = 'nt_cloud';
const AUTH = 'https://identitytoolkit.googleapis.com/v1/accounts';
let cache = null;

const keyParam = () => `?key=${encodeURIComponent(ENV.firebaseApiKey)}`;
const toTokens = (j) => ({
  uid: j.localId,
  idToken: j.idToken,
  refreshToken: j.refreshToken,
  expiresAt: Date.now() + Number(j.expiresIn || 3600) * 1000,
});

async function readTokens() {
  if (cache) return cache;
  try {
    const raw = await secureStore.get(KEY);
    if (raw) cache = JSON.parse(raw);
  } catch (e) {}
  return cache;
}

async function saveTokens(t) {
  cache = t;
  await secureStore.set(KEY, JSON.stringify(t));
}

async function post(url, body) {
  const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new AppError(json?.error?.message || 'CLOUD_ERROR');
  return json;
}

// Inicia sesión en la nube con las mismas credenciales (crea la cuenta si no existe).
// isNew = true en el registro: se intenta crear primero para evitar una petición fallida.
export async function connectCloud(email, password, isNew = false, displayName = '') {
  if (!cloudConfigured) return null;
  const body = { email, password, returnSecureToken: true };
  const first = isNew ? 'signUp' : 'signInWithPassword';
  const second = isNew ? 'signInWithPassword' : 'signUp';
  let json;
  let created = isNew;
  try {
    json = await post(`${AUTH}:${first}${keyParam()}`, body);
  } catch (e) {
    json = await post(`${AUTH}:${second}${keyParam()}`, body);
    created = !isNew;
  }
  const tokens = toTokens(json);
  await saveTokens(tokens);
  // Guarda el nombre en la cuenta de Firebase para poder recuperarlo al reinstalar la app
  if (created && displayName) {
    post(`${AUTH}:update${keyParam()}`, { idToken: tokens.idToken, displayName, returnSecureToken: false }).catch(() => {});
  }
  return tokens;
}

// Solo inicia sesión (nunca crea cuenta). Se usa para recuperar una cuenta tras reinstalar la app.
// Devuelve { tokens, displayName } o null si el correo/contraseña no existen en Firebase.
export async function signInCloudOnly(email, password) {
  if (!cloudConfigured) return null;
  try {
    const json = await post(`${AUTH}:signInWithPassword${keyParam()}`, { email, password, returnSecureToken: true });
    const tokens = toTokens(json);
    await saveTokens(tokens);
    return { tokens, displayName: String(json.displayName || '') };
  } catch (e) {
    return null;
  }
}

export async function getCloudSession() {
  if (!cloudConfigured) throw new AppError('Los servicios en la nube no están configurados (.env).');
  const t = await readTokens();
  if (!t) throw new AppError('Sin conexión a la nube. Cierra sesión y vuelve a entrar.');
  if (t.expiresAt - 60000 > Date.now()) return t;

  const res = await fetch(`https://securetoken.googleapis.com/v1/token${keyParam()}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `grant_type=refresh_token&refresh_token=${encodeURIComponent(t.refreshToken)}`,
  });
  const j = await res.json().catch(() => ({}));
  if (!res.ok) throw new AppError('Tu sesión en la nube expiró. Cierra sesión y vuelve a entrar.');
  const next = {
    uid: j.user_id,
    idToken: j.id_token,
    refreshToken: j.refresh_token,
    expiresAt: Date.now() + Number(j.expires_in || 3600) * 1000,
  };
  await saveTokens(next);
  return next;
}

export async function isCloudConnected() {
  return cloudConfigured && !!(await readTokens());
}

export async function disconnectCloud() {
  cache = null;
  await secureStore.del(KEY);
}

export async function deleteCloudAccount() {
  const t = await getCloudSession();
  await post(`${AUTH}:delete${keyParam()}`, { idToken: t.idToken });
  await disconnectCloud();
}
