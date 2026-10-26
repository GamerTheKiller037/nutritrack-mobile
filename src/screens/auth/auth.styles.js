import { StyleSheet } from 'react-native';
import { colors, font, radius, spacing } from '../../theme';

export const authStyles = StyleSheet.create({
  hero: { alignItems: 'flex-start', marginTop: spacing.lg, marginBottom: spacing.xl },
  brand: { ...font.h3, color: colors.primary, marginTop: spacing.md },
  title: { ...font.h1, marginTop: spacing.xs },
  subtitle: { ...font.small, marginTop: 4, fontSize: 14 },
  errorBox: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.dangerSoft, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.md },
  errorText: { flex: 1, color: colors.danger, fontSize: 13 },
  footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: spacing.lg },
  footerText: font.small,
  section: { marginTop: spacing.sm, marginBottom: spacing.sm },
  consentTitle: { ...font.h3, marginBottom: spacing.sm },
  noticeCard: { marginBottom: spacing.md },
  noticeTitle: { ...font.h3, marginBottom: 6 },
  noticeBody: { ...font.body, lineHeight: 22, color: colors.muted },
  noticeMeta: { ...font.caption, marginBottom: spacing.lg },
});
