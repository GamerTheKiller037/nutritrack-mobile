import { StyleSheet } from 'react-native';
import { colors, radius, shadow, spacing, font } from '../theme';

export const screenStyles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
});

export const buttonStyles = StyleSheet.create({
  base: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, minHeight: 50, paddingHorizontal: 20, borderRadius: radius.md, borderWidth: 1 },
  sm: { minHeight: 38, paddingHorizontal: 14, borderRadius: radius.sm },
  label: { fontSize: 15, fontWeight: '600' },
});

export const inputStyles = StyleSheet.create({
  wrap: { marginBottom: spacing.md },
  label: { ...font.small, fontWeight: '600', marginBottom: 6, color: colors.ink },
  box: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 50, paddingHorizontal: 14, backgroundColor: colors.surface, borderWidth: 1.5, borderColor: colors.border, borderRadius: radius.md },
  focused: { borderColor: colors.primary },
  error: { borderColor: colors.danger },
  input: { flex: 1, fontSize: 15, color: colors.ink, paddingVertical: 10 },
  errorText: { ...font.caption, color: colors.danger, marginTop: 4 },
});

export const chipStyles = StyleSheet.create({
  base: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 8, paddingHorizontal: 14, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, marginRight: 8, marginBottom: 8 },
  active: { backgroundColor: colors.primary, borderColor: colors.primary },
  label: { fontSize: 13, fontWeight: '500', color: colors.ink },
  labelActive: { color: '#fff', fontWeight: '600' },
});

export const cardStyles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.md, borderWidth: 1, borderColor: colors.border, ...shadow.card },
});

export const checkboxStyles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: spacing.md },
  box: { width: 24, height: 24, borderRadius: 7, borderWidth: 1.5, borderColor: colors.border, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  boxOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  text: { flex: 1, ...font.small, color: colors.ink, lineHeight: 19 },
});

export const headerStyles = StyleSheet.create({
  wrap: { marginBottom: spacing.lg },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: font.h1,
  subtitle: { ...font.small, marginTop: 2 },
  back: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.md },
});

export const emptyStyles = StyleSheet.create({
  wrap: { alignItems: 'center', paddingVertical: spacing.xl, gap: 8 },
  icon: { width: 56, height: 56, borderRadius: 28, backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center' },
  title: font.h3,
  text: { ...font.small, textAlign: 'center' },
});

export const toastStyles = StyleSheet.create({
  wrap: { position: 'absolute', left: spacing.lg, right: spacing.lg },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.ink, borderRadius: radius.md, paddingVertical: 12, paddingHorizontal: 14, ...shadow.card },
  text: { flex: 1, color: '#fff', fontSize: 14 },
  action: { paddingHorizontal: 8, paddingVertical: 4 },
  actionText: { color: '#8FD3B6', fontWeight: '700', fontSize: 14 },
});

export const barStyles = StyleSheet.create({
  track: { height: 8, borderRadius: 4, backgroundColor: colors.surfaceAlt, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 4 },
});

export const chartStyles = StyleSheet.create({
  wrap: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', height: 130, marginTop: spacing.sm },
  col: { flex: 1, alignItems: 'center' },
  track: { width: 20, height: 100, borderRadius: 6, backgroundColor: colors.surfaceAlt, justifyContent: 'flex-end', overflow: 'hidden' },
  fill: { width: '100%', borderRadius: 6 },
  label: { ...font.caption, marginTop: 6 },
  labelToday: { color: colors.ink, fontWeight: '700' },
  targetLine: { position: 'absolute', left: 0, right: 0, height: 1, borderTopWidth: 1, borderStyle: 'dashed', borderColor: colors.muted },
});

export const strengthStyles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 6, marginTop: -4, marginBottom: spacing.md },
  seg: { flex: 1, height: 4, borderRadius: 2, backgroundColor: colors.surfaceAlt },
  label: { ...font.caption, marginBottom: spacing.md, marginTop: -8 },
});

export const splashStyles = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg, gap: 16 },
});

export const logoStyles = StyleSheet.create({
  box: { backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
});

export const switchStyles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 },
  icon: { width: 38, height: 38, borderRadius: 11, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  title: { ...font.body, fontWeight: '600' },
  sub: font.caption,
});

export const mapStyles = StyleSheet.create({
  wrap: { height: 260, borderRadius: radius.lg, overflow: 'hidden', marginBottom: spacing.md, borderWidth: 1, borderColor: colors.border },
  map: { flex: 1 },
});
