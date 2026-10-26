import React from 'react';
import { Text, View } from 'react-native';
import { emptyStyles as s } from './ui.styles';
import { colors } from '../theme';

export default function EmptyState({ icon: Icon, title, text }) {
  return (
    <View style={s.wrap}>
      <View style={s.icon}>{Icon ? <Icon size={26} color={colors.muted} /> : null}</View>
      <Text style={s.title}>{title}</Text>
      {text ? <Text style={s.text}>{text}</Text> : null}
    </View>
  );
}
