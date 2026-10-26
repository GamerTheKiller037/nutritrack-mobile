import { ENV, storageConfigured } from '../../config/env';
import { AppError } from '../../utils/errors';
import { getCloudSession } from './cloudAuth';

const MAX_CHARS = 900000; // Firestore: 1 MB por documento
const docUrl = (uid) =>
  `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(ENV.firebaseProjectId)}/databases/(default)/documents/backups/${encodeURIComponent(uid)}`;

function explain(res, fallback) {
  if (res.status === 401) return 'Sesión en la nube inválida. Vuelve a iniciar sesión.';
  if (res.status === 403) return 'Permisos denegados: revisa las reglas de seguridad en Firebase.';
  return fallback;
}

/* ---------- Cloud Firestore ---------- */
export async function uploadBackup(payload) {
  const text = JSON.stringify(payload);
  if (text.length > MAX_CHARS) throw new AppError('El respaldo es demasiado grande.');
  const t = await getCloudSession();
  const now = new Date().toISOString();
  const res = await fetch(docUrl(t.uid), {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${t.idToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ fields: { payload: { stringValue: text }, updatedAt: { timestampValue: now } } }),
  });
  if (!res.ok) throw new AppError(explain(res, 'No se pudo guardar el respaldo.'));
  return now;
}

export async function downloadBackup() {
  const t = await getCloudSession();
  const res = await fetch(docUrl(t.uid), { headers: { Authorization: `Bearer ${t.idToken}` } });
  if (res.status === 404) return null;
  if (!res.ok) throw new AppError(explain(res, 'No se pudo descargar el respaldo.'));
  const j = await res.json();
  const text = j?.fields?.payload?.stringValue;
  if (!text) return null;
  try {
    return { data: JSON.parse(text), updatedAt: j.fields.updatedAt?.timestampValue };
  } catch (e) {
    throw new AppError('El respaldo está dañado.');
  }
}

export async function deleteCloudBackup() {
  const t = await getCloudSession();
  await fetch(docUrl(t.uid), { method: 'DELETE', headers: { Authorization: `Bearer ${t.idToken}` } });
}

/* ---------- Cloud Storage ---------- */
const objectBase = () => `https://firebasestorage.googleapis.com/v0/b/${encodeURIComponent(ENV.firebaseBucket)}/o`;

export async function uploadProfilePhoto(uri) {
  if (!storageConfigured) throw new AppError('Cloud Storage no está configurado (.env).');
  const t = await getCloudSession();
  const blob = await (await fetch(uri)).blob();
  if (blob.size > 5 * 1024 * 1024) throw new AppError('La imagen supera 5 MB.');
  const name = encodeURIComponent(`users/${t.uid}/profile.jpg`);
  const res = await fetch(`${objectBase()}?name=${name}`, {
    method: 'POST',
    headers: { Authorization: `Firebase ${t.idToken}`, 'Content-Type': 'image/jpeg' },
    body: blob,
  });
  if (!res.ok) throw new AppError(explain(res, 'No se pudo subir la foto.'));
}

export async function deleteProfilePhoto() {
  if (!storageConfigured) return;
  const t = await getCloudSession();
  const name = encodeURIComponent(`users/${t.uid}/profile.jpg`);
  await fetch(`${objectBase()}/${name}`, { method: 'DELETE', headers: { Authorization: `Firebase ${t.idToken}` } });
}
