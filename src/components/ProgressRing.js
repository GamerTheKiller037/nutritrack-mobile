import React, { useState, useEffect } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { colors } from '../theme';

// El anillo se anima con un listener (sin Animated.createAnimatedComponent sobre SVG),
// así funciona igual en Android, iOS y web sin advertencias del DOM.
export default function ProgressRing({ size = 150, stroke = 14, progress = 0, color = colors.primary, children }) {
  const a = useState(() => new Animated.Value(0))[0];
  const [value, setValue] = useState(0);
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;

  useEffect(() => {
    const id = a.addListener(({ value: v }) => setValue(v));
    return () => a.removeListener(id);
  }, [a]);

  useEffect(() => {
    Animated.timing(a, { toValue: Math.min(Math.max(progress, 0), 1), duration: 1000, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
  }, [progress, a]);

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} style={{ transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={colors.surfaceAlt} strokeWidth={stroke} fill="none" />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${circ} ${circ}`}
          strokeDashoffset={circ * (1 - value)}
        />
      </Svg>
      <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>{children}</View>
    </View>
  );
}
