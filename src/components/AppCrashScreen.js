import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { AlertTriangle } from 'lucide-react-native';
import { colors } from '../theme';

/** Pantalla de recuperación: si algo inesperado falla, la app no se cierra; muestra esto y permite reintentar. */
export default function AppCrashScreen({ onRetry }) {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, backgroundColor: colors.bg }}>
      <AlertTriangle size={40} color={colors.primary} />
      <Text style={{ fontSize: 20, fontWeight: '700', color: colors.ink, marginTop: 16, textAlign: 'center' }}>Algo salió mal</Text>
      <Text style={{ fontSize: 15, color: colors.muted, marginTop: 8, textAlign: 'center' }}>
        Ocurrió un error inesperado, pero tus datos están a salvo. Toca el botón para volver a intentarlo.
      </Text>
      <Pressable
        onPress={onRetry}
        style={{ marginTop: 24, backgroundColor: colors.primary, paddingVertical: 14, paddingHorizontal: 28, borderRadius: 14 }}
      >
        <Text style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 16 }}>Reintentar</Text>
      </Pressable>
    </View>
  );
}
