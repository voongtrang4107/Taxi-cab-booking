export const colors = {
  brand600: '#FF2D55',  // Vibrant rose-red (like Apple Music)
  brand700: '#E6193E',  // Deeper rose
  brand800: '#C21033',  // Rich crimson
  brand100: '#FFE4EA',  // Soft blush
  brand50: '#FFF1F4',   // Whisper pink
  white: '#FFFFFF',
  bg: '#F2F4F8',        // Cool gray background (not pure white)
  surface: '#FFFFFF',
  surface2: '#F7F8FC',  // Very subtle blue-gray tint
  card: '#FFFFFF',
  border: '#E5E9F0',    // Soft cool border
  text: '#1A1D2E',      // Deep navy-charcoal for rich contrast
  muted: '#6B7394',     // Blue-gray muted (not plain gray)
  success: '#00C48C',   // Vibrant mint
  danger: '#FF3B5C',
  info: '#5B8DEF',      // Soft blue
  warning: '#FFB74D',
  // Gradient helpers (used inline)
  gradientStart: '#FF2D55',
  gradientEnd: '#FF6B81',
  gradientBgStart: '#667EEA',
  gradientBgEnd: '#764BA2',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48
};

export const radius = {
  card: 22,
  button: 16,
  input: 14,
  pill: 999,
  sheet: 28,
};

export const typography = {
  title: { fontSize: 26, lineHeight: 32, fontWeight: '800' as const, letterSpacing: -0.5 },
  h2: { fontSize: 18, lineHeight: 24, fontWeight: '700' as const, letterSpacing: -0.3 },
  h3: { fontSize: 15, lineHeight: 20, fontWeight: '600' as const, letterSpacing: -0.1 },
  body: { fontSize: 14, lineHeight: 20, fontWeight: '400' as const },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '600' as const, letterSpacing: 0.2 },
  small: { fontSize: 11, lineHeight: 14, fontWeight: '500' as const },
};
