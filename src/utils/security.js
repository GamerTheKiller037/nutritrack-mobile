import * as Crypto from 'expo-crypto';

// Iteraciones del hash de contraseña (balance rendimiento/seguridad en el dispositivo).
// En un backend real usa bcrypt / Argon2 / PBKDF2.
const ITERATIONS = 500;

export async function randomHex(bytes = 16) {
  const b = await Crypto.getRandomBytesAsync(bytes);
  return Array.from(b).map((x) => x.toString(16).padStart(2, '0')).join('');
}

export const sha256 = (text) => Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, text);

export async function hashPassword(password, salt) {
  let h = await sha256(`${salt}:${password}`);
  for (let i = 0; i < ITERATIONS; i++) h = await sha256(`${h}:${salt}`);
  return h;
}

// Comparación en tiempo constante (evita ataques de temporización)
export function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
