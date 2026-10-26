import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Text } from 'react-native';

export default function AnimatedNumber({ value, style, prefix = '', suffix = '', duration = 800 }) {
  const anim = useRef(new Animated.Value(0)).current;
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    const id = anim.addListener(({ value: v }) => setDisplay(Math.round(v)));
    Animated.timing(anim, { toValue: value, duration, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
    return () => anim.removeListener(id);
  }, [value, anim, duration]);
  return <Text style={style}>{`${prefix}${display}${suffix}`}</Text>;
}
