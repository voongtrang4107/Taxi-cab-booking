import React from 'react';
import { Pressable, StyleSheet, Text, View, Platform } from 'react-native';
import { colors, radius, spacing, typography } from '../../theme/tokens';
import { IconSymbol } from '../ui/icon-symbol';
import { useAppPalette } from '../../theme/palette';

type Props = {
  value?: string;
  placeholder?: string;
  onPress: () => void;
};

export const LocationSearch: React.FC<Props> = ({ value, placeholder = 'Bạn muốn đi đến đâu?', onPress }) => {
  const palette = useAppPalette();

  return (
    <Pressable
      style={({ pressed }) => [
        styles.container,
        {
          borderColor: palette.border,
          backgroundColor: pressed ? palette.surface2 : palette.surface,
          transform: [{ scale: pressed ? 0.98 : 1 }]
        }
      ]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="Chọn điểm đến"
    >
      <View style={styles.left}>
        <View style={[styles.iconWrap, { backgroundColor: palette.brand50 || '#FFF1F4' }]}>
          <IconSymbol name="magnifyingglass" size={16} color={palette.brand600} />
        </View>
        <Text
          style={[
            styles.value,
            { color: value?.trim() ? palette.text : palette.muted }
          ]}
          numberOfLines={1}
        >
          {value?.trim() ? value : placeholder}
        </Text>
      </View>
      <View style={[styles.actionBadge, { backgroundColor: palette.brand600 }]}>
        <Text style={styles.actionText}>Chọn</Text>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    height: 52,
    borderRadius: radius.input + 2,
    borderWidth: 1.5,
    paddingLeft: spacing.sm,
    paddingRight: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
    ...Platform.select({
      web: { cursor: 'pointer' } as any,
      default: {}
    })
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flex: 1
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center'
  },
  value: {
    ...typography.body,
    flex: 1,
    fontWeight: '500'
  },
  actionBadge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.pill
  },
  actionText: {
    ...typography.caption,
    color: '#FFFFFF',
    fontWeight: '700'
  }
});

