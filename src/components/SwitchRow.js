import React from 'react';
import { Switch, Text, View } from 'react-native';
import { switchStyles as s } from './ui.styles';
import { colors } from '../theme';

export default function SwitchRow({ icon: Icon, title, subtitle, value, onValueChange, disabled }) {
  return (
    <View style={s.row}>
      <View style={s.icon}>{Icon ? <Icon size={18} color={colors.primary} /> : null}</View>
      <View style={{ flex: 1 }}>
        <Text style={s.title}>{title}</Text>
        {subtitle ? <Text style={s.sub}>{subtitle}</Text> : null}
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        disabled={disabled}
        trackColor={{ false: colors.border, true: colors.primary }}
        thumbColor="#fff"
      />
    </View>
  );
}
