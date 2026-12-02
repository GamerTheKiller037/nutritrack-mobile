import { useCallback, useState } from 'react';
import { Animated } from 'react-native';
import * as Haptics from 'expo-haptics';

export default function useShake() {
  const x = useState(() => new Animated.Value(0))[0];
  const shake = useCallback(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
    Animated.sequence([10, -10, 8, -8, 4, 0].map((v) => Animated.timing(x, { toValue: v, duration: 50, useNativeDriver: true }))).start();
  }, [x]);
  return { style: { transform: [{ translateX: x }] }, shake };
}
