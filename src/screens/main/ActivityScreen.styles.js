import { StyleSheet } from 'react-native';
import { colors, font, radius, spacing } from '../../theme';

export const styles = StyleSheet.create({
  ringWrap: { alignItems: 'center', marginBottom: spacing.lg },
  ringValue: { fontSize: 34, fontWeight: '800', color: colors.ink, letterSpacing: -1 },
  ringLabel: font.caption,
  source: { ...font.small, textAlign: 'center', marginBottom: spacing.lg },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: spacing.md },
  tile: { width: '48%', backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.md, borderWidth: 1, borderColor: colors.border, gap: 6 },
  tileHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  tileName: { ...font.small, fontWeight: '600', color: colors.ink },
  tileValue: { ...font.h3, fontSize: 14 },
  sectionTitle: { ...font.h2, marginBottom: spacing.md, marginTop: spacing.sm },
  action: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.md, marginBottom: 8, borderWidth: 1, borderColor: colors.border },
  actionIcon: { width: 38, height: 38, borderRadius: 11, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  actionName: { ...font.body, fontWeight: '600' },
  actionValue: font.caption,
  badge: { alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 5, paddingHorizontal: 12, borderRadius: radius.pill, marginBottom: spacing.lg },
  badgeText: { fontSize: 12, fontWeight: '600' },
});
