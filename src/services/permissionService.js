import * as ImagePicker from 'expo-image-picker';
import * as Contacts from 'expo-contacts/legacy';
import * as Location from 'expo-location';
import { Camera as ExpoCamera } from 'expo-camera';
import { Pedometer } from 'expo-sensors';

const LIST = [
  ['camera', 'Cámara', () => ImagePicker.requestCameraPermissionsAsync()],
  ['microphone', 'Micrófono', () => ExpoCamera.requestMicrophonePermissionsAsync()],
  ['gallery', 'Galería', () => ImagePicker.requestMediaLibraryPermissionsAsync()],
  ['contacts', 'Contactos', () => Contacts.requestPermissionsAsync()],
  ['location', 'Ubicación', () => Location.requestForegroundPermissionsAsync()],
  ['motion', 'Actividad física', () => Pedometer.requestPermissionsAsync()],
];

export async function requestAllPermissions() {
  const out = [];
  for (const [key, label, request] of LIST) {
    try {
      const r = await request();
      out.push({ key, label, granted: !!r.granted });
    } catch (e) {
      out.push({ key, label, granted: false });
    }
  }
  return out;
}
