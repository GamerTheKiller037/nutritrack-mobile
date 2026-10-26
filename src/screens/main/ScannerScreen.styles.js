import { StyleSheet } from 'react-native';
import { colors, font, radius, spacing } from '../../theme';

export const FRAME_W = 280;
export const FRAME_H = 180;
const CORNER = { position: 'absolute', width: 34, height: 34, borderColor: '#fff' };

export const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#000' },
  frame: { position: 'absolute', width: FRAME_W, height: FRAME_H },
  tl: { ...CORNER, top: 0, left: 0, borderTopWidth: 4, borderLeftWidth: 4, borderTopLeftRadius: 14 },
  tr: { ...CORNER, top: 0, right: 0, borderTopWidth: 4, borderRightWidth: 4, borderTopRightRadius: 14 },
  bl: { ...CORNER, bottom: 0, left: 0, borderBottomWidth: 4, borderLeftWidth: 4, borderBottomLeftRadius: 14 },
  br: { ...CORNER, bottom: 0, right: 0, borderBottomWidth: 4, borderRightWidth: 4, borderBottomRightRadius: 14 },
  line: { position: 'absolute', top: 0, left: 10, right: 10, height: 2, backgroundColor: '#5FD3A5' },
  topBar: { position: 'absolute', left: spacing.lg, right: spacing.lg, flexDirection: 'row', justifyContent: 'space-between' },
  roundBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center' },
  hint: { position: 'absolute', left: 0, right: 0, textAlign: 'center', color: '#fff', fontSize: 14 },
  permission: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl, gap: 14, backgroundColor: colors.bg },
  permTitle: { ...font.h2, textAlign: 'center' },
  permText: { ...font.small, textAlign: 'center', fontSize: 14 },
});
