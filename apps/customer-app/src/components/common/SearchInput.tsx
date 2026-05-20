import React, { useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, TextInput, View, Platform } from 'react-native';
import { radius, spacing, typography } from '../../theme/tokens';
import { useAppPalette } from '../../theme/palette';
import { IconSymbol } from '../ui/icon-symbol';

type Props = {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
};

export const SearchInput: React.FC<Props> = ({ value, onChangeText, placeholder }) => {
  const palette = useAppPalette();
  const [isFocused, setIsFocused] = useState(false);
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handleFocus = () => {
    setIsFocused(true);
    Animated.spring(scaleAnim, {
      toValue: 1.02,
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
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <View
        style={[
          styles.container,
          {
            backgroundColor: isFocused ? palette.card : palette.surface2,
            borderColor: isFocused ? palette.brand600 : palette.border,
            shadowColor: palette.brand600,
            shadowOpacity: isFocused ? 0.08 : 0,
            shadowRadius: 12,
            shadowOffset: { width: 0, height: 4 },
            elevation: isFocused ? 3 : 1
          }
        ]}
      >
        <IconSymbol 
          name="magnifyingglass" 
          size={20} 
          color={isFocused ? palette.brand600 : palette.muted} 
        />
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder || 'Tìm kiếm'}
          placeholderTextColor={palette.muted}
          onFocus={handleFocus}
          onBlur={handleBlur}
          style={[styles.input, { color: palette.text }]}
          accessibilityLabel={placeholder || 'Tìm kiếm'}
        />
        {value ? (
          <Pressable onPress={() => onChangeText('')} hitSlop={10} style={styles.clearBtn}>
            <IconSymbol name="close.circle.fill" size={18} color={palette.muted} />
          </Pressable>
        ) : null}
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: radius.input,
    paddingHorizontal: spacing.md,
    height: 52,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm
  },
  input: {
    flex: 1,
    height: '100%',
    ...typography.body
  },
  clearBtn: {
    justifyContent: 'center',
    alignItems: 'center',
    ...Platform.select({
      web: { cursor: 'pointer' } as any,
      default: {}
    })
  }
});

