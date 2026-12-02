import React, { useState, useEffect } from 'react';
import { Animated, Easing, View } from 'react-native';
import { barStyles as s } from './ui.styles';
import { colors } from '../theme';

export default function ProgressBar({ value, max, color = colors.primary }) {
  const a = useState(() => new Animated.Value(0))[0];
  const ratio = max > 0 ? Math.min(value / max, 1) : 0;
  useEffect(() => {
    Animated.timing(a, { toValue: ratio, duration: 700, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
  }, [ratio, a]);
  return (
    <View style={s.track}>
      <Animated.View
        style={[s.fill, { backgroundColor: value > max ? colors.danger : color, width: a.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]}
      />
    </View>
  );
}
