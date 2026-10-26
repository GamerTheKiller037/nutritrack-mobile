import { StyleSheet } from 'react-native';
import { colors, font, radius, spacing } from '../../theme';

export const styles = StyleSheet.create({
  avatarWrap: { alignItems: 'center', gap: 12 },
  name: font.h2,
  email: font.small,
  photoBtns: { flexDirection: 'row', gap: 8 },
  sectionTitle: { ...font.h3, marginBottom: spacing.md },
  label: { ...font.small, fontWeight: '600', color: colors.ink, marginBottom: 6 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: spacing.sm },
  trio: { flexDirection: 'row', gap: 8 },
  statRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 },
  statKey: font.small,
  statVal: { ...font.body, fontWeight: '600' },
  permRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 5 },
  permLabel: { ...font.body, flex: 1 },
  consent: { ...font.small, marginBottom: spacing.md },
  stack: { gap: 8 },
});
