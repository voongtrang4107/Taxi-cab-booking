import React, { useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { radius, spacing, typography } from '../../theme/tokens';
import { useAppPalette } from '../../theme/palette';

type Props = {
  title: string;
  onPress?: () => void;
  disabled?: boolean;
  variant?: 'primary' | 'secondary';
};

export const PrimaryButton: React.FC<Props> = ({ title, onPress, disabled, variant = 'primary' }) => {
  const palette = useAppPalette();
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    if (disabled) return;
    Animated.spring(scaleAnim, {
      toValue: 0.96,
      useNativeDriver: true,
      speed: 20,
      bounciness: 4
    }).start();
  };

  const handlePressOut = () => {
    if (disabled) return;
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      speed: 20,
      bounciness: 4
    }).start();
  };

  const gradientColors = disabled
    ? [palette.surface2, palette.surface2]
    : variant === 'secondary'
    ? [palette.surface2, palette.surface2]
    : [palette.brand600, '#FF6B81'];

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={title}
      >
        <LinearGradient
          colors={gradientColors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[
            styles.btn,
            disabled ? styles.disabled : null,
            variant === 'secondary' ? styles.secondary : null
          ]}
        >
          <Text style={[
            styles.text,
            disabled ? { color: palette.muted } : null,
            variant === 'secondary' ? { color: palette.text } : null
          ]}>
            {title}
          </Text>
        </LinearGradient>
      </Pressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  btn: {
    minHeight: 52,
    borderRadius: radius.button,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    shadowColor: '#FF2D55',
    shadowOpacity: 0.3,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
    ...Platform.select({
      web: { cursor: 'pointer' } as any,
      default: {}
    })
  },
  secondary: {
    borderWidth: 1,
    borderColor: '#E5E9F0',
    shadowOpacity: 0,
    shadowColor: '#000',
    elevation: 0
  },
  disabled: {
    shadowOpacity: 0,
    elevation: 0,
    borderWidth: 1,
    borderColor: '#E2E8F0'
  },
  text: {
    ...typography.body,
    color: '#FFF',
    fontWeight: '700',
    letterSpacing: 0.4
  }
});


