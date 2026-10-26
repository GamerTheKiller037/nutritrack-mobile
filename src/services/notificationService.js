import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import { AppError } from '../utils/errors';

const supported = Platform.OS !== 'web';

if (supported) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
  });
}

const MEALS = [
  ['nt-breakfast', 'Desayuno', 'Es hora de registrar tu desayuno.', 8, 30],
  ['nt-lunch', 'Comida', 'No olvides registrar tu comida.', 14, 30],
  ['nt-dinner', 'Cena', 'Registra tu cena para cerrar el día.', 20, 0],
];
const WATER = [
  ['nt-water-1', 11, 0],
  ['nt-water-2', 15, 0],
  ['nt-water-3', 18, 0],
];

async function ensurePermission(ask = true) {
  if (!supported) return false;
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('reminders', {
      name: 'Recordatorios',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
  let { status } = await Notifications.getPermissionsAsync();
  if (status !== 'granted' && ask) status = (await Notifications.requestPermissionsAsync()).status;
  return status === 'granted';
}

const schedule = (id, title, body, hour, minute) =>
  Notifications.scheduleNotificationAsync({
    identifier: id,
    content: { title, body },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute, channelId: 'reminders' },
  });

const cancel = (ids) => Promise.all(ids.map((id) => Notifications.cancelScheduledNotificationAsync(id).catch(() => {})));

// silent=true: re-programa sin volver a pedir permiso (al iniciar sesión)
export async function setMealReminders(on, silent = false) {
  if (!supported) return false;
  await cancel(MEALS.map((m) => m[0]));
  if (!on) return true;
  if (!(await ensurePermission(!silent))) return false;
  for (const [id, title, body, h, m] of MEALS) await schedule(id, title, body, h, m);
  return true;
}

export async function setWaterReminders(on, silent = false) {
  if (!supported) return false;
  await cancel(WATER.map((w) => w[0]));
  if (!on) return true;
  if (!(await ensurePermission(!silent))) return false;
  for (const [id, h, m] of WATER) await schedule(id, 'Hidratación', 'Toma un vaso de agua.', h, m);
  return true;
}

export async function cancelAllReminders() {
  if (supported) await Notifications.cancelAllScheduledNotificationsAsync();
}

// Push remoto: token de Expo Push Service (requiere dispositivo físico y APK con FCM)
export async function getPushToken() {
  if (!supported) throw new AppError('Push no disponible en web.');
  if (!Device.isDevice) throw new AppError('Usa un dispositivo físico.');
  if (!(await ensurePermission(true))) throw new AppError('Permiso de notificaciones denegado.');
  const projectId = Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
  if (!projectId) throw new AppError('Falta el projectId de EAS. Ejecuta "eas init".');
  try {
    return (await Notifications.getExpoPushTokenAsync({ projectId })).data;
  } catch (e) {
    throw new AppError('No se pudo obtener el token push. En Expo Go (Android) no está disponible; usa el APK con FCM configurado.');
  }
}

export async function sendTestPush(token) {
  if (!/^ExponentPushToken\[[A-Za-z0-9_-]+\]$/.test(String(token))) throw new AppError('Token push inválido.');
  const res = await fetch('https://exp.host/--/api/v2/push/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ to: token, title: 'NutriTrack', body: 'Notificación push enviada desde la nube.' }),
  });
  if (!res.ok) throw new AppError('No se pudo enviar la notificación.');
}
