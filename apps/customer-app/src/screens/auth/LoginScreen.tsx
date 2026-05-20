import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { InputField } from '../../components/common/InputField';
import { PrimaryButton } from '../../components/common/PrimaryButton';
import { spacing, typography, radius } from '../../theme/tokens';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { AuthStackParamList } from '../../navigation/AuthStack';
import { customerApi } from '../../services/customerApi';
import { useToast } from '../../hooks/useToast';
import { useAppPalette } from '../../theme/palette';
import { LinearGradient } from 'expo-linear-gradient';

const LoginScreen = () => {
  const palette = useAppPalette();
  const navigation = useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
  const [identifier, setIdentifier] = useState('');
  const [loading, setLoading] = useState(false);
  const { push } = useToast();

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true
      })
    ]).start();
  }, [fadeAnim, slideAnim]);

  const handleContinue = async () => {
    const normalizedIdentifier = identifier.trim();
    if (!normalizedIdentifier) {
      push('Vui lòng nhập số điện thoại hoặc email', 'danger');
      return;
    }

    try {
      setLoading(true);
      const result = await customerApi.requestOtp(normalizedIdentifier);
      if (!result.ok) throw new Error('Không thể gửi OTP');
      navigation.navigate('Otp', { identifier: normalizedIdentifier });
    } catch (err: any) {
      push(err?.message || 'Gửi OTP thất bại', 'danger');
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient
      colors={['#1A1D2E', '#2D1B4E', '#1A1D2E']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.page}
    >
      <Animated.View style={[styles.cardWrap, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
        {/* Glassmorphic card */}
        <View style={styles.card}>
          <View style={styles.header}>
            <LinearGradient
              colors={['#FF2D55', '#FF6B81']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.logoBadge}
            >
              <Text style={styles.logoIcon}>🚗</Text>
            </LinearGradient>
            <Text style={styles.kicker}>CAB CUSTOMER</Text>
            <Text style={styles.title}>Chào mừng bạn</Text>
            <Text style={styles.subtitle}>Nhập số điện thoại hoặc email để đăng nhập</Text>
          </View>

          <InputField
            label="Số điện thoại hoặc Email"
            value={identifier}
            onChangeText={setIdentifier}
            placeholder="090xxxxxxx hoặc user@email.com"
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            textContentType="username"
          />

          <PrimaryButton title={loading ? 'Đang kiểm tra...' : 'Tiếp tục'} onPress={handleContinue} disabled={loading} />
        </View>
      </Animated.View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  page: {
    flex: 1,
    padding: spacing.xl,
    alignItems: 'center',
    justifyContent: 'center'
  },
  cardWrap: {
    width: '100%',
    maxWidth: 440,
    alignItems: 'center'
  },
  card: {
    width: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: radius.card + 4,
    padding: spacing.xxl,
    gap: spacing.xl,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 40,
    shadowOffset: { width: 0, height: 20 },
    elevation: 12
  },
  header: {
    gap: spacing.sm,
    alignItems: 'center'
  },
  logoBadge: {
    width: 56,
    height: 56,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
    shadowColor: '#FF2D55',
    shadowOpacity: 0.35,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6
  },
  logoIcon: {
    fontSize: 26
  },
  kicker: {
    ...typography.caption,
    fontWeight: '800',
    letterSpacing: 3,
    color: '#FF2D55',
    textTransform: 'uppercase'
  },
  title: {
    ...typography.title,
    fontSize: 26,
    fontWeight: '800',
    color: '#1A1D2E',
    textAlign: 'center'
  },
  subtitle: {
    ...typography.body,
    textAlign: 'center',
    color: '#6B7394',
    lineHeight: 20
  }
});

export default LoginScreen;
