import { Alert, Platform } from 'react-native';

// En web, Alert.alert de react-native-web no muestra nada: se usan window.alert / window.confirm.
export function notify(title, message = '') {
  if (Platform.OS === 'web') {
    globalThis.alert?.(message ? `${title}\n\n${message}` : title);
    return;
  }
  Alert.alert(title, message || undefined);
}

export function confirmAction({ title, message, confirmText = 'Aceptar', destructive = false, onConfirm }) {
  if (Platform.OS === 'web') {
    if (globalThis.confirm?.(`${title}\n\n${message}`)) onConfirm();
    return;
  }
  Alert.alert(title, message, [
    { text: 'Cancelar', style: 'cancel' },
    { text: confirmText, style: destructive ? 'destructive' : 'default', onPress: onConfirm },
  ]);
}
