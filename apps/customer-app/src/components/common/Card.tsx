import React from 'react';
import { Pressable, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { radius, spacing } from '../../theme/tokens';
import { useAppPalette } from '../../theme/palette';

type Props = {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
  variant?: 'default' | 'elevated' | 'outlined';
};

export const Card: React.FC<Props> = ({ children, style, onPress, variant = 'default' }) => {
  const palette = useAppPalette();

  const getCardStyles = () => {
    switch (variant) {
      case 'elevated':
        return {
          backgroundColor: palette.surface,
          borderColor: palette.border,
          shadowColor: palette.brand600,
          shadowOpacity: 0.08,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: 4 },
          elevation: 3,
          borderWidth: 0
        };
      case 'outlined':
        return {
          backgroundColor: palette.surface,
          borderColor: palette.border,
          borderWidth: 1,
          shadowOpacity: 0
        };
      default:
        return {
          backgroundColor: palette.surface,
          borderColor: palette.border,
          borderWidth: 1,
          shadowColor: '#000',
          shadowOpacity: 0.03,
          shadowRadius: 4,
          shadowOffset: { width: 0, height: 1 },
          elevation: 1
        };
    }
  };

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        style={({ pressed }) => [
          styles.card,
          getCardStyles(),
          pressed ? styles.pressed : null,
          style
        ]}
      >
        {children}
      </Pressable>
    );
  }

  return (
    <View
      style={[
        styles.card,
        getCardStyles(),
        style
      ]}
    >
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.card,
    padding: spacing.lg,
    gap: spacing.md
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }]
  }
});
