import React, { useRef } from 'react';
import { Animated, Pressable, StyleProp, StyleSheet, Text, TextStyle, ViewStyle, Platform } from 'react-native';
import { radius, spacing, typography } from '../../theme/tokens';
import { useAppPalette } from '../../theme/palette';

type Props = {
  title: string;
  onPress?: () => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
};

export const OutlineButton: React.FC<Props> = ({ title, onPress, disabled, style, textStyle }) => {
  const palette = useAppPalette();
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    if (disabled) return;
    Animated.spring(scaleAnim, {
      toValue: 0.97,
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

  return (
    <Animated.View style={[{ transform: [{ scale: scaleAnim }] }, style]}>
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={title}
        style={({ pressed }) => [
          styles.btn,
          {
            borderColor: palette.border,
            backgroundColor: pressed ? palette.surface2 : palette.card,
            shadowOpacity: pressed ? 0 : 0.04,
            elevation: pressed ? 0 : 1
          },
          disabled ? styles.disabled : null
        ]}
      >
        <Text style={[
          styles.text,
          { color: palette.text },
          disabled ? { color: palette.muted } : null,
          textStyle
        ]}>
          {title}
        </Text>
      </Pressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  btn: {
    minHeight: 52,
    borderRadius: radius.button,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    shadowColor: '#000',
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    ...Platform.select({
      web: { cursor: 'pointer' } as any,
      default: {}
    })
  },
  disabled: { opacity: 0.5 },
  text: { ...typography.body, fontWeight: '600', letterSpacing: 0.3 }
});

