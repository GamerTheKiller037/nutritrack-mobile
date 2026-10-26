export const colors = {
  bg: '#F5F3EE',
  surface: '#FFFFFF',
  surfaceAlt: '#EFECE4',
  ink: '#1C2420',
  muted: '#68726C',
  border: '#E2DED3',
  primary: '#1F6F54',
  primaryDark: '#16513E',
  primarySoft: '#E2F0EA',
  protein: '#2D6CB4',
  carbs: '#D08A2E',
  fat: '#B8563F',
  danger: '#B3261E',
  dangerSoft: '#FBE9E7',
  success: '#2E7D4F',
  overlay: 'rgba(20,26,23,0.5)',
};

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };
export const radius = { sm: 8, md: 12, lg: 18, pill: 999 };

export const font = {
  h1: { fontSize: 28, fontWeight: '700', letterSpacing: -0.5, color: colors.ink },
  h2: { fontSize: 20, fontWeight: '700', letterSpacing: -0.2, color: colors.ink },
  h3: { fontSize: 16, fontWeight: '600', color: colors.ink },
  body: { fontSize: 15, color: colors.ink },
  small: { fontSize: 13, color: colors.muted },
  caption: { fontSize: 12, color: colors.muted },
};

export const shadow = {
  card: {
    shadowColor: '#1C2420',
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
};
