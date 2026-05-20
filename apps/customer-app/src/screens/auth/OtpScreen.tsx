import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { InputField } from '../../components/common/InputField';
import { PrimaryButton } from '../../components/common/PrimaryButton';
import { spacing, typography, radius } from '../../theme/tokens';
import { useCustomerStore } from '../../store/customerStore';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { AuthStackParamList } from '../../navigation/AuthStack';
import { useToast } from '../../hooks/useToast';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAppPalette } from '../../theme/palette';
import { LinearGradient } from 'expo-linear-gradient';

const OtpScreen = () => {
  const palette = useAppPalette();
  const navigation = useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
  const route = useRoute<RouteProp<AuthStackParamList, 'Otp'>>();
  const [identifier, setIdentifier] = useState(route.params?.identifier?.trim() || '');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useCustomerStore();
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

  const handleVerify = async () => {
    const normalizedIdentifier = identifier.trim();
    if (!normalizedIdentifier) {
      push('Vui lòng nhập số điện thoại/email', 'danger');
      return;
    }

    const credential = otp.trim();
    if (!credential) {
      push('Vui lòng nhập mật khẩu', 'danger');
      return;
    }

    try {
      setLoading(true);
      await login(normalizedIdentifier, credential);
      push('Đăng nhập thành công', 'success');
    } catch (err: any) {
      console.warn('[customer-app] login failed', err);
      push(err?.message || 'Đăng nhập thất bại', 'danger');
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
        <View style={styles.card}>
          <View style={styles.header}>
            <View style={styles.lockBadge}>
              <Text style={styles.lockIcon}>🔐</Text>
            </View>
            <Text style={styles.kicker}>XÁC THỰC TÀI KHOẢN</Text>
            <Text style={styles.title}>Đăng nhập</Text>
            <Text style={styles.subtitle}>Nhập mật khẩu để vào ứng dụng</Text>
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

          <InputField
            label="Mật khẩu"
            value={otp}
            onChangeText={setOtp}
            placeholder="Nhập mật khẩu"
            autoCapitalize="none"
            autoCorrect={false}
            secureTextEntry
            textContentType="password"
          />

          <View style={styles.actionGroup}>
            <PrimaryButton title={loading ? 'Đang đăng nhập...' : 'Đăng nhập'} onPress={handleVerify} disabled={loading} />
            <PrimaryButton title="← Quay lại" onPress={() => navigation.replace('Login')} disabled={loading} variant="secondary" />
          </View>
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
  lockBadge: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: '#F2F4F8',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs
  },
  lockIcon: {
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
  },
  actionGroup: {
    gap: spacing.sm,
    marginTop: spacing.xs
  }
});

export default OtpScreen;
