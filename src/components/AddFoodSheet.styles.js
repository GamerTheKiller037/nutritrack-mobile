import { StyleSheet } from 'react-native';
import { colors, font, radius, spacing } from '../theme';

export const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: colors.overlay, justifyContent: 'flex-end' },
  sheet: { backgroundColor: colors.bg, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: spacing.lg, paddingBottom: spacing.xl },
  handle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: colors.border, marginBottom: spacing.md },
  title: font.h2,
  sub: { ...font.small, marginBottom: spacing.md },
  label: { ...font.small, fontWeight: '600', color: colors.ink, marginBottom: 6 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 4 },
  preview: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.md, marginVertical: spacing.md, borderWidth: 1, borderColor: colors.border },
  previewKcal: { fontSize: 26, fontWeight: '800', color: colors.primary },
  previewMacros: font.small,
});
