import { StyleSheet } from 'react-native';
import { colors, font, radius, spacing } from '../../theme';

export const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: spacing.sm },
  info: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.surfaceAlt, padding: spacing.md, borderRadius: radius.md, marginBottom: spacing.md },
  infoText: { ...font.small, flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.md, marginBottom: 8, borderWidth: 1.5, borderColor: colors.border },
  rowActive: { borderColor: colors.primary },
  name: { ...font.body, fontWeight: '600' },
  meta: font.caption,
  loading: { paddingVertical: spacing.lg },
});
