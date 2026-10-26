import React from 'react';
import { View } from 'react-native';
import { cardStyles as s } from './ui.styles';

export default function Card({ children, style }) {
  return <View style={[s.card, style]}>{children}</View>;
}
