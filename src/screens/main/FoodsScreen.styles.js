import { StyleSheet } from 'react-native';
import { colors, font, radius, spacing } from '../../theme';

export const styles = StyleSheet.create({
  searchRow: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  scanBtn: { width: 50, height: 50, borderRadius: radius.md, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  sectionTitle: { ...font.h3, marginBottom: spacing.sm, marginTop: spacing.sm },
  recents: { flexDirection: 'row', flexWrap: 'wrap' },
  foodRow: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.md, marginBottom: 8, borderWidth: 1, borderColor: colors.border },
  foodName: { ...font.body, fontWeight: '600' },
  foodMeta: font.caption,
  plus: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  manualRow: { flexDirection: 'row', gap: 8 },
  loading: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.primarySoft, padding: spacing.md, borderRadius: radius.md, marginBottom: spacing.md },
  loadingText: { color: colors.primaryDark, fontSize: 14 },
});
