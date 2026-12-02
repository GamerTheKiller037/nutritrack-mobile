import React from 'react';
import { Text, View } from 'react-native';
import { MapPin } from 'lucide-react-native';
import { mapStyles as s } from './ui.styles';
import { colors, font } from '../theme';

// Versión web (y respaldo nativo sin clave): muestra un aviso en lugar del mapa
export default function NearbyMap({ message = 'El mapa interactivo está disponible en la app móvil.' }) {
  return (
    <View style={[s.wrap, { height: 120, alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: colors.surface }]}>
      <MapPin size={24} color={colors.muted} />
      <Text style={[font.small, { textAlign: 'center', paddingHorizontal: 16 }]}>{message}</Text>
    </View>
  );
}
