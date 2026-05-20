import { useColorScheme } from 'react-native';
import { colors } from './tokens';

export const darkColors = {
  ...colors,
  bg: '#0D0F1A',        // Deep midnight navy
  surface: '#141728',   // Rich dark surface
  surface2: '#1A1E35',  // Elevated dark surface
  card: '#181C30',      // Floating card dark
  border: '#252A45',    // Subtle glowing border
  text: '#F1F3F9',      // Bright white text
  muted: '#8B92B3',     // Lavender-gray muted
  white: '#FFFFFF',
};

export const lightColors = colors;

export function useAppPalette() {
  const scheme = useColorScheme();
  return scheme === 'dark' ? darkColors : lightColors;
}
