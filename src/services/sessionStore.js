import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

const isWeb = Platform.OS === 'web';

// Móvil: Keychain/Keystore (SecureStore). Web (solo desarrollo): localStorage.
export const secureStore = {
  get: async (key) => (isWeb ? globalThis.localStorage.getItem(key) : SecureStore.getItemAsync(key)),
  set: async (key, value) => (isWeb ? globalThis.localStorage.setItem(key, value) : SecureStore.setItemAsync(key, value)),
  del: async (key) => {
    try {
      if (isWeb) globalThis.localStorage.removeItem(key);
      else await SecureStore.deleteItemAsync(key);
    } catch (e) {}
  },
};

const KEY = 'nt_session';

export async function saveSession(session) {
  await secureStore.set(KEY, JSON.stringify(session));
}

export async function readSession() {
  try {
    const raw = await secureStore.get(KEY);
    if (!raw) return null;
    const s = JSON.parse(raw);
    if (Number.isInteger(s?.userId) && /^[0-9a-f]{64}$/.test(s?.token)) return s;
  } catch (e) {}
  return null;
}

export const clearSession = () => secureStore.del(KEY);
