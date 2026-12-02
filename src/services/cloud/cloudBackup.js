import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { ENV } from '../../config/env';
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

/* ---------- Almacenamiento de la foto en la nube (plan gratuito Spark) ----------
 * Firebase Storage exige el plan Blaze (con tarjeta) en proyectos nuevos. Para seguir en el plan
 * gratuito, la foto se reduce a 320 px JPEG y se guarda como base64 en Cloud Firestore
 * (colección photos/{uid}, máx. ~300 KB). Las reglas solo permiten acceso al dueño (uid).
 */
const MAX_PHOTO_CHARS = 300000;
const photoUrl = (uid) =>
  `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(ENV.firebaseProjectId)}/databases/(default)/documents/photos/${encodeURIComponent(uid)}`;

async function toSmallJpegBase64(uri) {
  const ref = await ImageManipulator.manipulate(uri).resize({ width: 320 }).renderAsync();
  const out = await ref.saveAsync({ compress: 0.6, format: SaveFormat.JPEG, base64: true });
  return out.base64 || '';
}

export async function uploadProfilePhoto(uri) {
  const t = await getCloudSession();
  let base64;
  try {
    base64 = await toSmallJpegBase64(uri);
  } catch (e) {
    throw new AppError('No se pudo preparar la imagen.');
  }
  if (!base64 || base64.length > MAX_PHOTO_CHARS || !/^[A-Za-z0-9+/=]+$/.test(base64)) {
    throw new AppError('La imagen no es válida o es demasiado grande.');
  }
  const res = await fetch(photoUrl(t.uid), {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${t.idToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fields: {
        contentType: { stringValue: 'image/jpeg' },
        data: { stringValue: base64 },
        updatedAt: { timestampValue: new Date().toISOString() },
      },
    }),
  });
  if (!res.ok) throw new AppError(explain(res, 'No se pudo subir la foto.'));
}

// Devuelve la foto como data URI (validada) o null si no existe
export async function downloadProfilePhoto() {
  const t = await getCloudSession();
  const res = await fetch(photoUrl(t.uid), { headers: { Authorization: `Bearer ${t.idToken}` } });
  if (res.status === 404) return null;
  if (!res.ok) throw new AppError(explain(res, 'No se pudo descargar la foto.'));
  const j = await res.json();
  const data = j?.fields?.data?.stringValue;
  if (!data || data.length > MAX_PHOTO_CHARS || !/^[A-Za-z0-9+/=]+$/.test(data)) return null;
  return `data:image/jpeg;base64,${data}`;
}

export async function deleteProfilePhoto() {
  const t = await getCloudSession();
  await fetch(photoUrl(t.uid), { method: 'DELETE', headers: { Authorization: `Bearer ${t.idToken}` } });
}
