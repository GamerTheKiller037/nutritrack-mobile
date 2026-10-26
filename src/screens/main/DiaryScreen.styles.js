import { StyleSheet } from 'react-native';
import { colors, font, radius, spacing } from '../../theme';

export const styles = StyleSheet.create({
  banner: { backgroundColor: colors.primarySoft, borderColor: colors.primarySoft, gap: 10 },
  bannerTitle: { ...font.h3, color: colors.primaryDark },
  bannerText: { ...font.small, color: colors.primaryDark },
  ringRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  ringValue: { fontSize: 32, fontWeight: '800', color: colors.ink, letterSpacing: -1 },
  ringLabel: { ...font.caption, marginTop: -2 },
  stats: { flex: 1, gap: 12 },
  statLabel: font.caption,
  statValue: { ...font.h3, marginTop: 1 },
  macroRow: { marginBottom: spacing.md },
  macroHead: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  macroName: { ...font.body, fontWeight: '600' },
  macroValue: font.small,
  sectionTitle: { ...font.h2, marginBottom: spacing.md },
  mealHead: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 4 },
  mealIcon: { width: 34, height: 34, borderRadius: 10, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  mealName: { ...font.h3, flex: 1 },
  mealKcal: font.small,
  addBtn: { width: 34, height: 34, borderRadius: 17, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  entry: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderTopWidth: 1, borderTopColor: colors.border },
  entryName: { ...font.body, fontWeight: '500' },
  entryMeta: font.caption,
  delBtn: { padding: 8, borderRadius: radius.sm },
  emptyMeal: { ...font.small, paddingVertical: 8 },
});
