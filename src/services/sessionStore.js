import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

const KEY = 'nt_session';
const isWeb = Platform.OS === 'web';

// En móvil: Keychain/Keystore (SecureStore). En web (solo desarrollo): localStorage,
// porque SecureStore no existe en navegador. No es almacenamiento seguro.
const storage = isWeb
  ? {
      set: async (v) => globalThis.localStorage.setItem(KEY, v),
      get: async () => globalThis.localStorage.getItem(KEY),
      del: async () => globalThis.localStorage.removeItem(KEY),
    }
  : {
      set: (v) => SecureStore.setItemAsync(KEY, v),
      get: () => SecureStore.getItemAsync(KEY),
      del: () => SecureStore.deleteItemAsync(KEY),
    };

export async function saveSession(session) {
  await storage.set(JSON.stringify(session));
}

export async function readSession() {
  try {
    const raw = await storage.get();
    if (!raw) return null;
    const s = JSON.parse(raw);
    if (Number.isInteger(s?.userId) && /^[0-9a-f]{64}$/.test(s?.token)) return s;
  } catch (e) {}
  return null;
}

export async function clearSession() {
  try {
    await storage.del();
  } catch (e) {}
}
