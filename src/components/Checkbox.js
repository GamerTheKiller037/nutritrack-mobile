import React from 'react';
import { Text, View } from 'react-native';
import { Check } from 'lucide-react-native';
import PressableScale from './PressableScale';
import { checkboxStyles as s } from './ui.styles';

export default function Checkbox({ checked, onChange, label }) {
  return (
    <PressableScale onPress={() => onChange(!checked)} scaleTo={0.98} style={s.row}>
      <View style={[s.box, checked && s.boxOn]}>{checked ? <Check size={16} color="#fff" strokeWidth={3} /> : null}</View>
      <Text style={s.text}>{label}</Text>
    </PressableScale>
  );
}
