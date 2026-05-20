import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { OutlineButton } from '../../components/common/OutlineButton';
import { colors, spacing, typography } from '../../theme/tokens';
import { useCustomerStore } from '../../store/customerStore';
import { useScreenMetrics } from '../../hooks/useScreenMetrics';
import { useAppPalette } from '../../theme/palette';
import { IconSymbol } from '../../components/ui/icon-symbol';

const primary = '#FF2A54';
const primaryDark = '#E61B43';

const ProfileWalletScreen = () => {
  const { user, logout } = useCustomerStore();
  const metrics = useScreenMetrics();
  const palette = useAppPalette();

  return (
    <View style={[styles.container, { backgroundColor: palette.bg, paddingHorizontal: metrics.horizontalPadding }]}>
      <ScrollView contentContainerStyle={[styles.scrollContent, { maxWidth: metrics.contentMaxWidth }]} showsVerticalScrollIndicator={false}>
        <View style={styles.headerWrap}>
          <LinearGradient 
            colors={[primary, primaryDark]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.headerGradient}
          >
            <View style={styles.headerContent}>
              <View style={styles.avatarWrapper}>
                <LinearGradient
                  colors={['rgba(255,255,255,0.2)', 'rgba(255,255,255,0.05)']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.avatar}
                >
                  <Text style={styles.avatarText}>{(user?.name || 'K').charAt(0).toUpperCase()}</Text>
                </LinearGradient>
              </View>
              
              <Text style={styles.name}>{user?.name || 'Khách'}</Text>
              <View style={styles.ratingWrap}>
                <IconSymbol name="star.fill" size={14} color="#FFD700" />
                <Text style={styles.rating}>4.9</Text>
                <Text style={styles.phone}>• {user?.phone || '090x xxx xxx'}</Text>
              </View>

              <View style={styles.badge}>
                <IconSymbol name="checkmark.circle.fill" size={14} color="#FFF" />
                <Text style={styles.badgeText}>Thành viên</Text>
              </View>
            </View>
          </LinearGradient>
        </View>

        <View style={styles.infoWrap}>
          <View style={styles.sectionHeader}>
            <IconSymbol name="person.fill" size={16} color={palette.brand600} />
            <Text style={[styles.infoTitle, { color: palette.text }]}>Thông tin tài khoản</Text>
          </View>
          <Text style={[styles.infoSubtitle, { color: palette.muted }]}>Thông tin cơ bản của bạn</Text>

          <View style={[styles.infoRow, { borderColor: palette.border, backgroundColor: palette.surface }]}>
            <Text style={[styles.infoLabel, { color: palette.muted }]}>Họ tên</Text>
            <Text style={[styles.infoValue, { color: palette.text }]}>{user?.name || '-'}</Text>
          </View>

          <View style={[styles.infoRow, { borderColor: palette.border, backgroundColor: palette.surface }]}>
            <Text style={[styles.infoLabel, { color: palette.muted }]}>Email</Text>
            <Text style={[styles.infoValue, { color: palette.text }]}>{user?.email || '-'}</Text>
          </View>

          <View style={[styles.infoRow, { borderColor: palette.border, backgroundColor: palette.surface }]}>
            <Text style={[styles.infoLabel, { color: palette.muted }]}>Số điện thoại</Text>
            <Text style={[styles.infoValue, { color: palette.text }]}>{user?.phone || '-'}</Text>
          </View>

          <View style={[styles.infoRow, { borderColor: palette.border, backgroundColor: palette.surface }]}>
            <Text style={[styles.infoLabel, { color: palette.muted }]}>Mã người dùng</Text>
            <Text style={[styles.infoValue, { color: palette.text, fontFamily: 'monospace' }]}>{user?.id || '-'}</Text>
          </View>
        </View>

        <View style={styles.logoutWrap}>
          <OutlineButton title="Đăng xuất" onPress={logout} />
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { width: '100%', alignSelf: 'center', paddingBottom: spacing.xl },
  headerWrap: { paddingTop: spacing.lg, paddingBottom: spacing.lg },
  headerGradient: {
    borderRadius: 24,
    paddingVertical: spacing.xxl,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    overflow: 'hidden',
    shadowColor: '#FF2A54',
    shadowOpacity: 0.2,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 5
  },
  headerContent: {
    alignItems: 'center',
    gap: spacing.md
  },
  avatarWrapper: {
    borderRadius: 50,
    overflow: 'hidden',
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.3)',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3
  },
  avatar: {
    width: 96,
    height: 96,
    alignItems: 'center',
    justifyContent: 'center'
  },
  avatarText: { ...typography.title, color: '#FFF', fontSize: 40, fontWeight: '700' },
  name: { ...typography.title, color: '#FFF', marginTop: spacing.xs },
  ratingWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs
  },
  rating: { ...typography.body, color: '#FFF', fontWeight: '600' },
  phone: { ...typography.body, color: 'rgba(255,255,255,0.9)' },
  badge: {
    marginTop: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.2)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs
  },
  badgeText: { ...typography.body, color: '#FFF', fontWeight: '600' },
  infoWrap: { marginTop: spacing.lg, gap: spacing.md },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm
  },
  infoTitle: { ...typography.h2 },
  infoSubtitle: { ...typography.body, marginTop: -spacing.xs },
  infoLabel: { ...typography.body },
  infoValue: { ...typography.body, fontWeight: '600' },
  infoRow: {
    gap: spacing.xs,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    shadowColor: '#000',
    shadowOpacity: 0.02,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1
  },
  logoutWrap: { marginTop: spacing.xl }
});

export default ProfileWalletScreen;
