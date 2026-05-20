import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { AuthStackParamList } from '../../navigation/AuthStack';
import { spacing, typography } from '../../theme/tokens';
import { Carousel } from '../../components/common/Carousel';
import { PrimaryButton } from '../../components/common/PrimaryButton';
import { LinearGradient } from 'expo-linear-gradient';

const SplashScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
  const [index, setIndex] = useState(0);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true
      })
    ]).start();
  }, [fadeAnim, slideAnim]);

  useEffect(() => {
    const timer = setTimeout(() => navigation.replace('Login'), 4200);
    return () => clearTimeout(timer);
  }, [navigation]);

  const slides = [
    { title: 'Đặt xe nhanh', subtitle: 'Tối ưu hành trình, tiết kiệm thời gian' },
    { title: 'Theo dõi realtime', subtitle: 'Biết vị trí tài xế mọi lúc mọi nơi' },
    { title: 'Thanh toán dễ dàng', subtitle: 'Nhiều phương thức, an toàn tuyệt đối' }
  ];

  return (
    <LinearGradient
      colors={['#1A1D2E', '#2D1B4E', '#1A1D2E']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      <Animated.View style={[styles.inner, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
        <View style={styles.logoWrap}>
          <LinearGradient
            colors={['#FF2D55', '#FF6B81']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.logoBadge}
          >
            <Text style={styles.logoIcon}>🚗</Text>
          </LinearGradient>
          <Text style={styles.logoText}>CAB</Text>
          <Text style={styles.logoSub}>Ứng dụng đặt xe</Text>
        </View>

        <View style={styles.carouselWrap}>
          <Carousel slides={slides} activeIndex={index} onIndexChange={setIndex} />
        </View>

        <View style={styles.btnWrap}>
          <PrimaryButton title="Bắt đầu ngay" onPress={() => navigation.replace('Login')} />
        </View>
      </Animated.View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1
  },
  inner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    gap: spacing.xxxl
  },
  logoWrap: {
    alignItems: 'center',
    gap: spacing.md
  },
  logoBadge: {
    width: 80,
    height: 80,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#FF2D55',
    shadowOpacity: 0.4,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8
  },
  logoIcon: {
    fontSize: 36
  },
  logoText: {
    fontSize: 40,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 6
  },
  logoSub: {
    ...typography.body,
    color: 'rgba(255,255,255,0.6)',
    letterSpacing: 1
  },
  carouselWrap: {
    width: '100%',
    maxWidth: 400
  },
  btnWrap: {
    width: '100%',
    maxWidth: 320
  }
});

export default SplashScreen;
