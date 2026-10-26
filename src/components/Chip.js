import React from 'react';
import { Text } from 'react-native';
import PressableScale from './PressableScale';
import { chipStyles as s } from './ui.styles';
import { colors } from '../theme';

export default function Chip({ label, icon: Icon, active, onPress }) {
  return (
    <PressableScale onPress={onPress} scaleTo={0.94} style={[s.base, active && s.active]}>
      {Icon ? <Icon size={15} color={active ? '#fff' : colors.muted} /> : null}
      <Text style={[s.label, active && s.labelActive]}>{label}</Text>
    </PressableScale>
  );
}
