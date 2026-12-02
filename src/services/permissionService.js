import { Platform } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Contacts from 'expo-contacts/legacy';
import * as Location from 'expo-location';
import * as SMS from 'expo-sms';
import * as Notifications from 'expo-notifications';
import { requestRecordingPermissionsAsync } from 'expo-audio';
import { Pedometer } from 'expo-sensors';

const isWeb = Platform.OS === 'web';

// Cada entrada devuelve { granted, note? }. Los fallos nunca rompen la pantalla.
const LIST = [
  ['camera', 'Cámara', async () => ImagePicker.requestCameraPermissionsAsync()],
  ['microphone', 'Micrófono', async () => requestRecordingPermissionsAsync()],
  ['gallery', 'Galería / almacenamiento', async () => ImagePicker.requestMediaLibraryPermissionsAsync()],
  ['contacts', 'Contactos', async () => Contacts.requestPermissionsAsync()],
  ['location', 'Ubicación (GPS)', async () => Location.requestForegroundPermissionsAsync()],
  ['motion', 'Actividad física (podómetro)', async () => Pedometer.requestPermissionsAsync()],
  [
    'notifications',
    'Notificaciones',
    async () => (isWeb ? { granted: false, note: 'No disponible en web' } : Notifications.requestPermissionsAsync()),
  ],
  // SMS y llamadas se hacen con las apps del sistema (el usuario confirma): no requieren permiso peligroso.
  ['sms', 'SMS', async () => ({ granted: await SMS.isAvailableAsync(), note: 'Compositor del sistema' })],
  ['phone', 'Llamadas', async () => ({ granted: !isWeb, note: isWeb ? 'No disponible en web' : 'Marcador del sistema (intent tel:)' })],
];

export async function requestAllPermissions() {
  const out = [];
  for (const [key, label, request] of LIST) {
    try {
      const r = await request();
      out.push({ key, label, granted: !!r.granted, note: r.note });
    } catch (e) {
      out.push({ key, label, granted: false, note: 'No disponible en este dispositivo' });
    }
  }
  return out;
}
