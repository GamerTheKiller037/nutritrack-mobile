import { ACTIVITY_VALUES, GOAL_KEYS } from '../constants/options';

/* ---------- Saneamiento ---------- */
// Elimina caracteres de control, colapsa espacios y limita longitud.
export const cleanText = (v, max = 100) =>
  String(v ?? '').replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);

export const normalizeEmail = (v) => String(v ?? '').trim().toLowerCase();

export const toNumber = (v) => {
  const s = String(v ?? '').trim().replace(',', '.');
  return /^\d+(\.\d+)?$/.test(s) ? Number(s) : NaN;
};

/* ---------- Listas blancas (whitelist) ---------- */
const NAME_RE = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ][A-Za-zÁÉÍÓÚÜÑáéíóúüñ .'-]{1,59}$/;
const EMAIL_RE = /^[A-Za-z0-9._%+-]{1,64}@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;
const PHOTO_RE = /^(file|content):\/\/[^\s'"<>]+$/;

export const isValidBarcode = (c) => /^\d{8,14}$/.test(String(c ?? ''));
// Imágenes en línea (foto recuperada de la nube o elegida en web): solo JPEG/PNG/WebP en base64, máx. ~3 MB
const DATA_IMG_RE = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;
export const isValidPhotoUri = (u) => {
  const v = String(u ?? '');
  return PHOTO_RE.test(v) || (v.length < 3000000 && DATA_IMG_RE.test(v));
};

export const validateName = (v) =>
  NAME_RE.test(cleanText(v, 60)) ? null : 'Usa solo letras y espacios (2 a 60 caracteres).';

export const validateEmail = (v) => {
  const e = normalizeEmail(v);
  return e.length <= 254 && EMAIL_RE.test(e) ? null : 'Ingresa un correo válido.';
};

export function validatePassword(v) {
  const p = String(v ?? '');
  if (p.length < 8 || p.length > 64) return 'Debe tener entre 8 y 64 caracteres.';
  if (!/[a-z]/.test(p) || !/[A-Z]/.test(p) || !/\d/.test(p)) return 'Incluye mayúscula, minúscula y número.';
  return null;
}

export function passwordScore(p) {
  const v = String(p ?? '');
  let score = 0;
  if (v.length >= 8) score++;
  if (/[a-z]/.test(v) && /[A-Z]/.test(v)) score++;
  if (/\d/.test(v)) score++;
  if (/[^A-Za-z0-9]/.test(v) || v.length >= 12) score++;
  return score; // 0-4
}

/* ---------- Formularios ---------- */
export function validateRegistration({ name, email, password, confirm, consentData, consentSensitive }) {
  const errors = {};
  const n = validateName(name);
  if (n) errors.name = n;
  const e = validateEmail(email);
  if (e) errors.email = e;
  const p = validatePassword(password);
  if (p) errors.password = p;
  if (!errors.password && password !== confirm) errors.confirm = 'Las contraseñas no coinciden.';
  if (!consentData || !consentSensitive) errors.consent = 'Debes aceptar ambos consentimientos para continuar.';
  return errors;
}

export function validateProfile(input) {
  const errors = {};
  const age = toNumber(input.age);
  const weight = toNumber(input.weight);
  const height = toNumber(input.height);
  if (!(age >= 10 && age <= 100)) errors.age = 'Entre 10 y 100.';
  if (!(weight >= 25 && weight <= 300)) errors.weight = 'Entre 25 y 300 kg.';
  if (!(height >= 100 && height <= 250)) errors.height = 'Entre 100 y 250 cm.';
  if (!['M', 'F'].includes(input.sex)) errors.sex = 'Valor inválido.';
  if (!ACTIVITY_VALUES.includes(input.activity)) errors.activity = 'Valor inválido.';
  if (!GOAL_KEYS.includes(input.goal)) errors.goal = 'Valor inválido.';
  const values = { sex: input.sex, age: Math.round(age), weight, height, activity: input.activity, goal: input.goal };
  return { errors, values };
}
