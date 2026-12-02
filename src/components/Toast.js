import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Pressable, Text, View } from 'react-native';
import { Check, Info } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { toastStyles as s } from './ui.styles';

const ToastContext = createContext({ show: () => {} });
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }) {
  const insets = useSafeAreaInsets();
  const [toast, setToast] = useState(null);
  const anim = useState(() => new Animated.Value(0))[0];
  const timer = useRef(null);

  const hide = useCallback(() => {
    Animated.timing(anim, { toValue: 0, duration: 200, useNativeDriver: true }).start(() => setToast(null));
  }, [anim]);

  const show = useCallback(
    (message, opts = {}) => {
      clearTimeout(timer.current);
      setToast({ message, ...opts });
      anim.setValue(0);
      Animated.spring(anim, { toValue: 1, useNativeDriver: true, bounciness: 8 }).start();
      timer.current = setTimeout(hide, opts.duration || 3000);
    },
    [anim, hide]
  );

  useEffect(() => () => clearTimeout(timer.current), []);
  const value = useMemo(() => ({ show }), [show]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {toast ? (
        <Animated.View
          pointerEvents="box-none"
          style={[s.wrap, { bottom: insets.bottom + 84, opacity: anim, transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) }] }]}
        >
          <View style={s.pill}>
            {toast.type === 'error' ? <Info size={18} color="#F5B5AE" /> : <Check size={18} color="#8FD3B6" strokeWidth={3} />}
            <Text style={s.text}>{toast.message}</Text>
            {toast.actionLabel ? (
              <Pressable
                style={s.action}
                onPress={() => {
                  hide();
                  toast.onAction && toast.onAction();
                }}
              >
                <Text style={s.actionText}>{toast.actionLabel}</Text>
              </Pressable>
            ) : null}
          </View>
        </Animated.View>
      ) : null}
    </ToastContext.Provider>
  );
}
