import React, { useState, useEffect } from 'react';
import { Animated, Easing, Text, View } from 'react-native';
import { chartStyles as s } from './ui.styles';
import { colors } from '../theme';

function DayBar({ item, max, target }) {
  const a = useState(() => new Animated.Value(0))[0];
  const ratio = max > 0 ? item.kcal / max : 0;
  useEffect(() => {
    Animated.timing(a, { toValue: ratio, duration: 800, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
  }, [ratio, a]);
  return (
    <View style={s.col}>
      <View style={s.track}>
        <Animated.View
          style={[s.fill, { backgroundColor: item.kcal > target ? colors.carbs : colors.primary, height: a.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]}
        />
      </View>
      <Text style={[s.label, item.isToday && s.labelToday]}>{item.label}</Text>
    </View>
  );
}

export default function WeekChart({ data, target }) {
  const max = Math.max(target, ...data.map((d) => d.kcal), 1);
  return (
    <View>
      <View style={s.wrap}>
        {data.map((d) => (
          <DayBar key={d.key} item={d} max={max} target={target} />
        ))}
      </View>
    </View>
  );
}
