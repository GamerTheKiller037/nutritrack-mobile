import React from 'react';
import { ActivityIndicator, Text } from 'react-native';
import PressableScale from './PressableScale';
import { buttonStyles as s } from './ui.styles';
import { colors } from '../theme';

const VARIANTS = {
  primary: { bg: colors.primary, fg: '#fff', border: colors.primary },
  secondary: { bg: colors.surface, fg: colors.ink, border: colors.border },
  soft: { bg: colors.primarySoft, fg: colors.primaryDark, border: colors.primarySoft },
  danger: { bg: colors.dangerSoft, fg: colors.danger, border: colors.dangerSoft },
  ghost: { bg: 'transparent', fg: colors.primary, border: 'transparent' },
};

export default function Button({ label, onPress, icon: Icon, variant = 'primary', loading = false, disabled = false, size = 'md', style }) {
  const v = VARIANTS[variant];
  const inactive = disabled || loading;
  return (
    <PressableScale
      onPress={onPress}
      disabled={inactive}
      style={[s.base, size === 'sm' && s.sm, { backgroundColor: v.bg, borderColor: v.border, opacity: inactive ? 0.5 : 1 }, style]}
    >
      {loading ? (
        <ActivityIndicator color={v.fg} />
      ) : (
        <>
          {Icon ? <Icon size={18} color={v.fg} strokeWidth={2.2} /> : null}
          <Text style={[s.label, { color: v.fg }]}>{label}</Text>
        </>
      )}
    </PressableScale>
  );
}
