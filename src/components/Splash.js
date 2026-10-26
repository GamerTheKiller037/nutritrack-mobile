import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import LogoMark from './LogoMark';
import { splashStyles as s } from './ui.styles';
import { colors } from '../theme';

export default function Splash() {
  return (
    <View style={s.wrap}>
      <LogoMark size={72} />
      <ActivityIndicator color={colors.primary} />
    </View>
  );
}
