import { StyleSheet } from 'react-native';
import { colors, font, radius, spacing } from '../../theme';

export const styles = StyleSheet.create({
  summary: { ...font.small, lineHeight: 20, marginBottom: spacing.md, backgroundColor: colors.surfaceAlt, padding: spacing.md, borderRadius: radius.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.md, marginBottom: 8, borderWidth: 1, borderColor: colors.border },
  name: { ...font.body, fontWeight: '600' },
  phone: font.caption,
  list: { paddingBottom: spacing.xl },
});
