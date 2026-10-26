import React from 'react';
import { Text, View } from 'react-native';
import { strengthStyles as s } from './ui.styles';
import { colors } from '../theme';
import { passwordScore } from '../utils/validators';

const LABELS = ['Muy débil', 'Débil', 'Aceptable', 'Buena', 'Fuerte'];
const COLORS = [colors.danger, colors.danger, colors.carbs, colors.primary, colors.success];

export default function PasswordStrength({ password }) {
  if (!password) return null;
  const score = passwordScore(password);
  return (
    <View>
      <View style={s.row}>
        {[0, 1, 2, 3].map((i) => (
          <View key={i} style={[s.seg, i < score && { backgroundColor: COLORS[score] }]} />
        ))}
      </View>
      <Text style={s.label}>Seguridad: {LABELS[score]}</Text>
    </View>
  );
}
