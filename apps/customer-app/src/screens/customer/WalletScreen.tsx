import React, { useCallback, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View, Platform, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useCustomerStore } from '../../store/customerStore';
import { Card } from '../../components/common/Card';
import { PrimaryButton } from '../../components/common/PrimaryButton';
import { colors, spacing, typography, radius } from '../../theme/tokens';
import { formatVnd } from '../../utils/format';
import { IconSymbol } from '../../components/ui/icon-symbol';
import type { MainStackParamList } from '../../navigation/MainStack';
import { listPaymentMethods, type PaymentMethodItem } from '../../lib/settings-storage';
import { useScreenMetrics } from '../../hooks/useScreenMetrics';
import { useAppPalette } from '../../theme/palette';
import { SkeletonBlock } from '../../components/common/SkeletonBlock';
import { StateView } from '../../components/common/StateView';

const WalletScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<MainStackParamList>>();
  const { walletBalance } = useCustomerStore();
  const metrics = useScreenMetrics();
  const palette = useAppPalette();
  const { width } = useWindowDimensions();
  const isDesktop = Platform.OS === 'web' && width > 768;

  const [methods, setMethods] = useState<PaymentMethodItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshMethods = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const items = await listPaymentMethods();
      setMethods(items);
    } catch {
      setError('Không tải được phương thức thanh toán.');
      setMethods([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void refreshMethods();
    }, [refreshMethods])
  );

  return (
    <View style={[styles.container, { backgroundColor: palette.bg }, isDesktop ? { paddingHorizontal: spacing.xl } : { paddingHorizontal: metrics.horizontalPadding }]}>
      <ScrollView 
        contentContainerStyle={[styles.scrollContent, isDesktop ? styles.desktopScrollContent : { maxWidth: metrics.contentMaxWidth }]} 
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.title, { color: palette.text }]}>Ví của bạn</Text>

        <View style={isDesktop ? styles.desktopLayoutGrid : styles.mobileLayoutGrid}>
          {/* Left Column: Balance & Top-up Card */}
          <View style={isDesktop ? styles.desktopColumnLeft : null}>
            <LinearGradient
              colors={[colors.brand600, colors.brand800]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[styles.balanceCard, { overflow: 'hidden' }]}
            >
              <View style={styles.balanceContent}>
                <View>
                  <Text style={[styles.label, { color: 'rgba(255,255,255,0.8)' }]}>Số dư khả dụng</Text>
                  <Text style={[styles.amount, { color: '#FFF' }]}>{formatVnd(walletBalance)}</Text>
                </View>
                <View style={styles.walletIconWrap}>
                  <LinearGradient
                    colors={['rgba(255,255,255,0.2)', 'rgba(255,255,255,0.05)']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.iconGradient}
                  >
                    <IconSymbol name="creditcard.fill" size={28} color="#FFF" />
                  </LinearGradient>
                </View>
              </View>
            </LinearGradient>

            <View style={[styles.actions, { marginTop: spacing.md }, (metrics.isCompact || isDesktop) ? styles.actionsCompact : null]}>
              <View style={styles.actionBtn}>
                <PrimaryButton title="Nạp tiền" onPress={() => Alert.alert('Thông báo', 'Tính năng nạp tiền sẽ được bổ sung ở backend sau.')} />
              </View>
              <View style={styles.actionBtn}>
                <PrimaryButton title="Quản lý phương thức" onPress={() => navigation.navigate('PaymentMethods')} />
              </View>
            </View>
          </View>

          {/* Right Column: Methods Checklist */}
          <View style={isDesktop ? styles.desktopColumnRight : null}>
            <Card variant="elevated">
              <View style={styles.sectionHeader}>
                <IconSymbol name="creditcard.fill" size={16} color={palette.brand600} />
                <Text style={[styles.sectionTitle, { color: palette.text }]}>Phương thức thanh toán</Text>
              </View>

              {loading ? (
                <View style={styles.skeletonList}>
                  <SkeletonBlock height={22} />
                  <SkeletonBlock height={22} width="88%" />
                </View>
              ) : error ? (
                <StateView type="error" title="Không tải được dữ liệu" message={error} actionLabel="Thử lại" onAction={() => void refreshMethods()} />
              ) : methods.length ? (
                methods.map((method, idx) => (
                  <View
                    key={method.id}
                    style={[
                      styles.methodRow,
                      idx !== methods.length - 1 && { borderBottomWidth: 1, borderBottomColor: palette.border }
                    ]}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.desc, { color: palette.text }]}>
                        {method.label}
                      </Text>
                      {method.details && (
                        <Text style={[styles.descDetail, { color: palette.muted }]}>
                          {method.details}
                        </Text>
                      )}
                    </View>
                    {method.isDefault && (
                      <View style={[styles.defaultTag, { backgroundColor: 'rgba(16, 185, 129, 0.1)' }]}>
                        <Text style={[styles.defaultTagText, { color: colors.success }]}>Mặc định</Text>
                      </View>
                    )}
                  </View>
                ))
              ) : (
                <StateView type="empty" title="Chưa có phương thức" message="Bạn có thể thêm trong phần Quản lý phương thức." />
              )}
            </Card>
          </View>
        </View>
      </ScrollView>

      {/* Hide footer on desktop web */}
      {!isDesktop && (
        <View style={[styles.footer, { borderTopColor: palette.border, backgroundColor: palette.bg }]}>
          <PrimaryButton title="Mở quản lý phương thức" onPress={() => navigation.navigate('PaymentMethods')} />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { width: '100%', alignSelf: 'center', paddingTop: spacing.xl, gap: spacing.lg, paddingBottom: spacing.xl },
  desktopScrollContent: {
    paddingTop: spacing.xl,
    gap: spacing.lg,
    paddingBottom: spacing.xl,
    width: '100%',
    maxWidth: '100%' as any
  },
  desktopLayoutGrid: {
    flexDirection: 'row',
    gap: spacing.xl,
    width: '100%',
    alignItems: 'flex-start',
    marginTop: spacing.md
  },
  mobileLayoutGrid: {
    width: '100%',
    gap: spacing.lg
  },
  desktopColumnLeft: {
    width: 380,
    gap: spacing.md
  },
  desktopColumnRight: {
    flex: 1,
    gap: spacing.md
  },
  title: { ...typography.title, fontSize: 24, fontWeight: '800' },
  balanceCard: {
    borderRadius: radius.card,
    padding: spacing.lg,
    shadowColor: colors.brand600,
    shadowOpacity: 0.2,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 5
  },
  balanceContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start'
  },
  label: { ...typography.body, marginBottom: spacing.xs },
  amount: { ...typography.title },
  walletIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    overflow: 'hidden'
  },
  iconGradient: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center'
  },
  actions: { flexDirection: 'row', gap: spacing.md },
  actionsCompact: { flexDirection: 'column' },
  actionBtn: { flex: 1 },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md
  },
  sectionTitle: { ...typography.h2 },
  methodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingVertical: spacing.md
  },
  desc: { ...typography.body, fontWeight: '500' },
  descDetail: { ...typography.caption, marginTop: spacing.xs },
  defaultTag: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill
  },
  defaultTagText: { ...typography.caption, fontWeight: '700' },
  footer: {
    borderTopWidth: 1,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md
  },
  skeletonList: { gap: spacing.sm }
});

export default WalletScreen;
