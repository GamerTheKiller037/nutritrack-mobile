import { StyleSheet } from 'react-native';
import { colors, font, radius, spacing } from '../../theme';

export const styles = StyleSheet.create({
  title: { ...font.h3, marginBottom: 4 },
  text: { ...font.small, marginBottom: spacing.md, lineHeight: 19 },
  status: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: spacing.sm },
  dot: { width: 10, height: 10, borderRadius: 5 },
  statusText: { ...font.body, fontWeight: '600' },
  stack: { gap: 8 },
  warn: { flexDirection: 'row', gap: 8, backgroundColor: colors.surfaceAlt, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.md },
  warnText: { ...font.small, flex: 1 },
});
