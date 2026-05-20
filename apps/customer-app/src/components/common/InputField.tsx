import React, { useRef, useState } from 'react';
import { Animated, StyleSheet, Text, TextInput, View, Platform } from 'react-native';
import type { TextInputProps } from 'react-native';
import { radius, spacing, typography } from '../../theme/tokens';
import { useAppPalette } from '../../theme/palette';

type Props = {
  label?: string;
  value: string;
  onChangeText: (v: string) => void;
  placeholder?: string;
} & Pick<TextInputProps, 'autoCapitalize' | 'autoCorrect' | 'keyboardType' | 'secureTextEntry' | 'textContentType'>;

export const InputField: React.FC<Props> = ({ label, value, onChangeText, placeholder, keyboardType, ...textInputProps }) => {
  const palette = useAppPalette();
  const [isFocused, setIsFocused] = useState(false);
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handleFocus = () => {
    setIsFocused(true);
    Animated.spring(scaleAnim, {
      toValue: 1.01,
      useNativeDriver: true,
      speed: 20,
      bounciness: 4
    }).start();
  };

  const handleBlur = () => {
    setIsFocused(false);
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      speed: 20,
      bounciness: 4
    }).start();
  };

  return (
    <View style={styles.wrap}>
      {label ? (
        <Text style={[
          styles.label,
          { 
            color: isFocused ? palette.brand600 : palette.muted,
            fontWeight: isFocused ? '700' : '600'
          }
        ]}>
          {label}
        </Text>
      ) : null}
      <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={palette.muted}
          keyboardType={keyboardType}
          selectionColor={palette.brand600}
          cursorColor={palette.brand600}
          onFocus={handleFocus}
          onBlur={handleBlur}
          {...textInputProps}
          accessibilityLabel={label || placeholder || 'Ô nhập liệu'}
          style={[
            styles.input,
            {
              borderColor: isFocused ? palette.brand600 : palette.border,
              color: palette.text,
              backgroundColor: isFocused ? palette.card : palette.surface2,
              shadowColor: palette.brand600,
              shadowOpacity: isFocused ? 0.08 : 0,
              shadowRadius: 10,
              shadowOffset: { width: 0, height: 4 },
              elevation: isFocused ? 3 : 1
            }
          ]}
        />
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: { gap: spacing.xs },
  label: { ...typography.caption, letterSpacing: 0.2 },
  input: {
    minHeight: 52,
    borderWidth: 1.5,
    borderRadius: radius.input,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    ...typography.body,
    ...Platform.select({
      web: { cursor: 'text' } as any,
      default: {}
    })
  }
});

