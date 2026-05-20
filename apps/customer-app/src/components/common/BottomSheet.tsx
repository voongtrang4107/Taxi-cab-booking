import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, LayoutAnimation, Platform, Pressable, ScrollView, StyleSheet, Text, UIManager, View, useWindowDimensions } from 'react-native';
import { spacing, typography, radius } from '../../theme/tokens';
import { useAppPalette } from '../../theme/palette';

type Props = {
  collapsedHeight?: number;
  children: React.ReactNode;
};

export const BottomSheet: React.FC<Props> = ({ collapsedHeight = 140, children }) => {
  const [expanded, setExpanded] = useState(false);
  const colors = useAppPalette();
  const { width } = useWindowDimensions();
  const isDesktop = Platform.OS === 'web' && width > 768;
  const caretAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
      UIManager.setLayoutAnimationEnabledExperimental(true);
    }
  }, []);

  useEffect(() => {
    Animated.timing(caretAnim, {
      toValue: expanded ? 1 : 0,
      duration: 220,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true
    }).start();
  }, [caretAnim, expanded]);

  const toggle = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpanded((prev) => !prev);
  };

  const rotate = caretAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg']
  });

  // Native Web Desktop floating side panel
  if (isDesktop) {
    return (
      <View style={[styles.desktopContainer, { backgroundColor: 'rgba(24, 28, 48, 0.75)', borderColor: 'rgba(255, 255, 255, 0.08)', backdropFilter: 'blur(30px)' } as any]}>
        <ScrollView 
          showsVerticalScrollIndicator={false} 
          contentContainerStyle={styles.desktopContentScroll}
        >
          <View style={styles.content}>{children}</View>
        </ScrollView>
      </View>
    );
  }

  // Classic Mobile bottom drawer fallback
  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.card,
          borderColor: 'transparent',
          shadowColor: '#000',
          shadowOpacity: 0.12,
          shadowRadius: 30,
          shadowOffset: { width: 0, height: -6 },
          height: expanded ? undefined : collapsedHeight
        },
        expanded ? styles.expanded : null
      ]}
    >
      <Pressable
        onPress={toggle}
        style={styles.dragWrap}
        hitSlop={10}
        accessibilityRole="button"
        accessibilityLabel={expanded ? 'Thu gọn bảng thông tin' : 'Mở rộng bảng thông tin'}
      >
        <View style={[styles.drag, { backgroundColor: colors.border }]} />
        <Animated.View style={{ transform: [{ rotate }] }}>
          <Text style={[styles.caret, { color: colors.muted }]}>▼</Text>
        </Animated.View>
      </Pressable>
      <View style={styles.content}>{children}</View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
    borderBottomLeftRadius: radius.sheet,
    borderBottomRightRadius: radius.sheet,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xl,
    paddingTop: spacing.sm,
    position: 'absolute',
    bottom: spacing.lg,
    left: spacing.md,
    right: spacing.md,
    elevation: 16
  },
  expanded: {
    top: Platform.select({ ios: spacing.xl + 28, android: spacing.xl, default: spacing.xl + 8 })
  },
  dragWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: spacing.sm,
    gap: 6
  },
  drag: {
    width: 40,
    height: 4,
    borderRadius: 999,
    alignSelf: 'center',
    opacity: 0.4
  },
  caret: {
    fontSize: 9,
    fontWeight: '700'
  },
  content: {
    flex: 1,
    gap: spacing.md
  },
  // Elite Web layout styles
  desktopContainer: {
    position: 'absolute',
    top: 24,
    left: 24,
    width: 420,
    bottom: 24,
    borderRadius: 24,
    borderWidth: 1.5,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 30,
    shadowOffset: { width: 4, height: 10 },
    elevation: 20,
    overflow: 'hidden',
    zIndex: 1000,
  },
  desktopContentScroll: {
    padding: spacing.xl,
  }
});

