import React, { useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import type { RideOption } from '../../mock/data';
import { colors, radius, spacing, typography } from '../../theme/tokens';
import { formatVnd } from '../../utils/format';
import { IconSymbol } from '../ui/icon-symbol';
import { useAppPalette } from '../../theme/palette';

type Props = {
  option: RideOption;
  selected?: boolean;
  onPress?: () => void;
};

function resolveVehicleIcon(option: RideOption) {
  if (option.vehicleIcon) return option.vehicleIcon;
  return option.id === 'bike' ? 'motorbike.fill' : 'car.fill';
}

export const RideOptionCard: React.FC<Props> = ({ option, selected, onPress }) => {
  const palette = useAppPalette();
  const isDark = palette.bg === '#0D0F1A';
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.98,
      useNativeDriver: true,
      speed: 20,
      bounciness: 4
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      speed: 20,
      bounciness: 4
    }).start();
  };

  const vehicleIconBg = isDark ? 'rgba(255, 42, 84, 0.12)' : 'rgba(255, 42, 84, 0.08)';
  const vehicleIconColor = palette.brand600;
  const selectedCardGradient = isDark 
    ? ['rgba(255, 42, 84, 0.06)', 'rgba(255, 42, 84, 0.02)']
    : ['rgba(255, 42, 84, 0.03)', 'rgba(255, 42, 84, 0.01)'];

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[
          styles.card,
          {
            borderColor: selected ? palette.brand600 : palette.border,
            borderWidth: selected ? 2 : 1,
            shadowColor: selected ? palette.brand600 : '#000',
            shadowOpacity: selected ? 0.1 : 0.03,
            shadowRadius: selected ? 12 : 6,
            shadowOffset: selected ? { width: 0, height: 4 } : { width: 0, height: 2 },
            elevation: selected ? 4 : 1
          }
        ]}
        accessibilityRole="button"
        accessibilityLabel={`Chọn ${option.name}`}
      >
        {selected && (
          <LinearGradient
            colors={selectedCardGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
            pointerEvents="none"
          />
        )}
        <View style={[styles.innerWrapper, { backgroundColor: selected ? 'transparent' : palette.card }]}>
          <View style={styles.headerRow}>
            <View style={[styles.vehicleIconWrap, { backgroundColor: vehicleIconBg }]}>
              <IconSymbol name={resolveVehicleIcon(option)} size={24} color={vehicleIconColor} />
            </View>

            <View style={styles.headerText}>
              <Text style={[styles.name, { color: palette.text, fontWeight: selected ? '700' : '600' }]}>
                {option.name}
              </Text>
              <Text style={[styles.subtext, { color: palette.muted }]}>
                Dự kiến {option.etaMinutes} phút
              </Text>
            </View>

            <View style={styles.priceBlock}>
              <Text style={[styles.price, { color: palette.brand600 }]}>
                {formatVnd(option.price)}
              </Text>
            </View>
          </View>

          <View style={styles.metricsRow}>
            <View style={[styles.metricChip, { backgroundColor: palette.surface2 }]}>
              <IconSymbol name="person.fill" size={13} color={palette.muted} />
              <Text style={[styles.metricText, { color: palette.muted }]}>
                {option.capacity} chỗ
              </Text>
            </View>

            <View style={[styles.metricChip, { backgroundColor: palette.surface2 }]}>
              <IconSymbol name="clock.fill" size={13} color={palette.muted} />
              <Text style={[styles.metricText, { color: palette.muted }]}>
                {option.etaMinutes} phút
              </Text>
            </View>

            {option.surgeLabel ? (
              <View style={[styles.metricChip, { backgroundColor: isDark ? 'rgba(255, 42, 84, 0.15)' : palette.brand100 }]}>
                <IconSymbol name="flash.fill" size={13} color={palette.brand600} />
                <Text style={[styles.metricText, { color: palette.brand600 }]}>
                  {option.surgeLabel}
                </Text>
              </View>
            ) : null}
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.card,
    overflow: 'hidden',
    ...Platform.select({
      web: { cursor: 'pointer' } as any,
      default: {}
    })
  },
  innerWrapper: {
    padding: spacing.md,
    gap: spacing.sm
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm
  },
  vehicleIconWrap: {
    height: 44,
    width: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center'
  },
  headerText: {
    flex: 1,
    gap: 2
  },
  name: {
    ...typography.h2
  },
  subtext: {
    ...typography.caption
  },
  priceBlock: {
    alignItems: 'flex-end'
  },
  price: {
    ...typography.h2,
    fontWeight: '700'
  },
  metricsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    flexWrap: 'wrap',
    marginTop: spacing.xs
  },
  metricChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6
  },
  metricText: {
    ...typography.caption,
    fontWeight: '600'
  }
});

