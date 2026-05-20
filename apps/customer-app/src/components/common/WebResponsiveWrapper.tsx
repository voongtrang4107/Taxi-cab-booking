import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Platform,
  useWindowDimensions,
  Pressable,
  ScrollView,
  Animated
} from 'react-native';
import { useCustomerStore } from '../../store/customerStore';
import { colors, spacing, radius, typography } from '../../theme/tokens';
import { IconSymbol } from '../ui/icon-symbol';
import { navigationRef } from '../../utils/navigation';

type Props = {
  children: React.ReactNode;
};

export const WebResponsiveWrapper: React.FC<Props> = ({ children }) => {
  const { width } = useWindowDimensions();
  const store = useCustomerStore();
  const isWeb = Platform.OS === 'web' && width > 768;

  // Track the current navigation route name to highlight active sidebar button
  const [currentRoute, setCurrentRoute] = useState('Home');

  // Pulse animation for live network indicator dot
  const pulseAnim = useRef(new Animated.Value(0.4)).current;

  // Listen to navigation state changes to sync active sidebar buttons
  useEffect(() => {
    if (!isWeb) return undefined;

    // Initial sync
    if (navigationRef.isReady()) {
      const route = navigationRef.getCurrentRoute();
      if (route) setCurrentRoute(route.name);
    }

    const unsubscribe = navigationRef.addListener('state', () => {
      const route = navigationRef.getCurrentRoute();
      if (route) {
        // If nested within stack/tabs, try to resolve the root route name
        setCurrentRoute(route.name);
      }
    });

    return unsubscribe;
  }, [isWeb]);

  // Network pulse animation loop
  useEffect(() => {
    if (!isWeb) return;
    
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true
        }),
        Animated.timing(pulseAnim, {
          toValue: 0.4,
          duration: 1000,
          useNativeDriver: true
        })
      ])
    ).start();
  }, [isWeb, pulseAnim]);

  // If not web or on mobile width, render app natively (collapsing to mobile viewports)
  if (!isWeb) {
    return <>{children}</>;
  }

  const handleNavigate = (screenName: string) => {
    if (navigationRef.isReady()) {
      navigationRef.navigate(screenName);
      setCurrentRoute(screenName);
    }
  };

  const menuItems = [
    { name: 'Home', label: 'Trang chủ', icon: 'house.fill' as const },
    { name: 'History', label: 'Lịch sử chuyến đi', icon: 'clock.fill' as const },
    { name: 'Wallet', label: 'Ví & Thanh toán', icon: 'creditcard.fill' as const },
    { name: 'Profile', label: 'Tài khoản', icon: 'person.fill' as const },
    { name: 'Settings', label: 'Cài đặt hệ thống', icon: 'gearshape.fill' as const },
  ];

  return (
    <View style={styles.webContainer}>
      {/* Premium glowing ambient gradients */}
      <View style={styles.bgGlowPurple} />
      <View style={styles.bgGlowRose} />
      <View style={styles.bgGlassmorphism} />

      {/* Main Full-Screen Layout */}
      <View style={styles.workspace}>
        
        {/* Left Side: Premium Navigation & Profile Sidebar */}
        <View style={styles.sidebar}>
          <ScrollView 
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.sidebarScrollContent}
          >
            {/* Logo and Live Status Indicator */}
            <View style={styles.brandContainer}>
              <View style={styles.logoBadge}>
                <Text style={styles.logoText}>CAB</Text>
                <View style={styles.logoDot} />
              </View>
              <Text style={styles.brandTitle}>PREMIUM PORTAL</Text>
              <View style={styles.networkBadge}>
                <Animated.View style={[styles.networkPulseDot, { opacity: pulseAnim }]} />
                <Text style={styles.networkText}>Live Telemetry Active</Text>
              </View>
            </View>

            {/* Profile Widget */}
            <View style={styles.card}>
              <Text style={styles.cardLabel}>THÀNH VIÊN PREMIUM</Text>
              {store.authenticated && store.user ? (
                <View style={styles.profileBox}>
                  <View style={styles.profileAvatarBox}>
                    <IconSymbol name="person.fill" size={22} color="#FF2D55" />
                  </View>
                  <View style={styles.profileTextWrap}>
                    <Text style={styles.profileName} numberOfLines={1}>{store.user.name}</Text>
                    <Text style={styles.profilePhone} numberOfLines={1}>{store.user.phone}</Text>
                    <View style={styles.vipBadge}>
                      <Text style={styles.vipBadgeText}>VIP GOLD MEMBER</Text>
                    </View>
                  </View>
                </View>
              ) : (
                <View style={styles.profileBox}>
                  <View style={[styles.profileAvatarBox, { backgroundColor: 'rgba(255,255,255,0.05)' }]}>
                    <IconSymbol name="person.fill" size={22} color="#8B92B3" />
                  </View>
                  <View style={styles.profileTextWrap}>
                    <Text style={[styles.profileName, { color: '#8B92B3' }]}>Khách Vãng Lai</Text>
                    <Text style={styles.profilePhone}>Đang chờ đăng nhập...</Text>
                  </View>
                </View>
              )}

              {/* Glowing Platinum Virtual Credit Card */}
              <View style={styles.walletCard}>
                <View style={styles.walletCardHeader}>
                  <Text style={styles.walletCardTitle}>Virtual Wallet Card</Text>
                  <IconSymbol name="creditcard.fill" size={18} color="#FFF" />
                </View>
                <Text style={styles.walletBalanceText}>
                  {store.authenticated ? '450.000 đ' : '0 đ'}
                </Text>
                <View style={styles.walletCardFooter}>
                  <Text style={styles.walletCardNumber}>•••• •••• •••• 8888</Text>
                  <Text style={styles.walletCardStatus}>PLATINUM CLUB</Text>
                </View>
              </View>
            </View>

            {/* Navigation Sidebar Menu */}
            <View style={styles.menuCard}>
              <Text style={[styles.cardLabel, { marginBottom: spacing.sm }]}>ĐIỀU HƯỚNG CHÍNH</Text>
              
              <View style={styles.menuList}>
                {menuItems.map((item) => {
                  const isActive = currentRoute === item.name || (item.name === 'Home' && ['Destination', 'RideOptions', 'SearchingDriver', 'RideTracking', 'Payment', 'Rating'].includes(currentRoute));
                  return (
                    <Pressable
                      key={item.name}
                      style={({ pressed }) => [
                        styles.menuBtn,
                        isActive ? styles.menuBtnActive : null,
                        pressed ? { opacity: 0.85 } : null
                      ]}
                      onPress={() => handleNavigate(item.name)}
                    >
                      <IconSymbol 
                        name={item.icon} 
                        size={18} 
                        color={isActive ? '#FF2D55' : '#8B92B3'} 
                      />
                      <Text style={[
                        styles.menuBtnText, 
                        isActive ? styles.menuBtnTextActive : null
                      ]}>
                        {item.label}
                      </Text>
                      {isActive && <View style={styles.activeIndicatorDot} />}
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Telemetry Status and system metrics */}
            <View style={styles.card}>
              <Text style={styles.cardLabel}>THÔNG TIN HỆ THỐNG</Text>
              <View style={styles.systemStatusGrid}>
                <View style={styles.statusGridItem}>
                  <Text style={styles.gridItemLabel}>API PING</Text>
                  <Text style={styles.gridItemValue}>14ms</Text>
                </View>
                <View style={styles.statusGridItem}>
                  <Text style={styles.gridItemLabel}>GATEWAY</Text>
                  <Text style={[styles.gridItemValue, { color: '#00C48C' }]}>ONLINE</Text>
                </View>
              </View>
            </View>

          </ScrollView>
        </View>

        {/* Right Side: Frameless, Stretchable Content Workspace */}
        <View style={styles.contentWorkspace}>
          {children}
        </View>

      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  webContainer: {
    width: '100%',
    height: '100vh' as any,
    backgroundColor: '#070913',
    position: 'relative',
    overflow: 'hidden',
  },
  // Ambient gradients
  bgGlowPurple: {
    position: 'absolute',
    top: '-20%',
    left: '-10%',
    width: '50%',
    height: '70%',
    borderRadius: 999,
    backgroundColor: 'rgba(118, 75, 162, 0.12)',
    filter: 'blur(150px)' as any,
  },
  bgGlowRose: {
    position: 'absolute',
    bottom: '-10%',
    right: '-10%',
    width: '40%',
    height: '60%',
    borderRadius: 999,
    backgroundColor: 'rgba(255, 45, 85, 0.1)',
    filter: 'blur(150px)' as any,
  },
  bgGlassmorphism: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(13, 15, 26, 0.25)',
  },
  workspace: {
    flex: 1,
    flexDirection: 'row',
    zIndex: 10,
  },
  // Left Sidebar Panel
  sidebar: {
    width: 290,
    borderRightWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.06)',
    backgroundColor: 'rgba(11, 13, 23, 0.9)',
    backdropFilter: 'blur(30px)' as any,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 20,
    shadowOffset: { width: 4, height: 0 },
    elevation: 8,
  },
  sidebarScrollContent: {
    padding: spacing.lg,
    gap: spacing.md
  },
  brandContainer: {
    alignItems: 'center',
    marginBottom: spacing.xs,
    gap: spacing.xs
  },
  logoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FF2D55',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 8,
    gap: 4
  },
  logoText: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 1
  },
  logoDot: {
    width: 6,
    height: 6,
    borderRadius: 999,
    backgroundColor: '#FFF'
  },
  brandTitle: {
    color: '#FFF',
    fontWeight: '800',
    letterSpacing: 3,
    fontSize: 10,
    marginTop: 4
  },
  networkBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: 'rgba(255,255,255,0.03)',
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 2
  },
  networkPulseDot: {
    width: 6,
    height: 6,
    borderRadius: 999,
    backgroundColor: '#00C48C'
  },
  networkText: {
    fontSize: 9,
    color: '#8B92B3',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5
  },
  // Card elements
  card: {
    backgroundColor: 'rgba(20, 23, 40, 0.5)',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.05)',
    padding: spacing.md + 2,
    gap: spacing.md,
  },
  cardLabel: {
    fontSize: 9,
    color: '#8B92B3',
    fontWeight: '800',
    letterSpacing: 1.5,
    textTransform: 'uppercase'
  },
  // Profile Section
  profileBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  profileAvatarBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 45, 85, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 45, 85, 0.15)'
  },
  profileTextWrap: {
    flex: 1,
    gap: 1
  },
  profileName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFF'
  },
  profilePhone: {
    fontSize: 11,
    color: '#8B92B3'
  },
  vipBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255, 183, 77, 0.15)',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
    marginTop: 2
  },
  vipBadgeText: {
    fontSize: 8,
    fontWeight: '800',
    color: '#FFB74D',
    letterSpacing: 0.5
  },
  // Virtual Card
  walletCard: {
    backgroundGradient: 'linear-gradient(135deg, #FF2D55 0%, #764BA2 100%)',
    backgroundColor: '#FF2D55',
    borderRadius: 12,
    padding: spacing.md,
    gap: spacing.md,
    marginTop: spacing.xs,
    shadowColor: '#FF2D55',
    shadowOpacity: 0.3,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 }
  },
  walletCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  walletCardTitle: {
    fontSize: 8,
    color: 'rgba(255,255,255,0.7)',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5
  },
  walletBalanceText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFF',
    letterSpacing: 0.5
  },
  walletCardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  walletCardNumber: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.9)',
    fontFamily: 'monospace'
  },
  walletCardStatus: {
    fontSize: 8,
    fontWeight: '800',
    color: '#FFF',
    letterSpacing: 0.5
  },
  // Menu Card styles
  menuCard: {
    backgroundColor: 'rgba(20, 23, 40, 0.5)',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.05)',
    padding: spacing.md,
  },
  menuList: {
    gap: 6
  },
  menuBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.md,
    borderRadius: 10,
    gap: spacing.md,
    position: 'relative',
    cursor: 'pointer' as any,
    transition: 'all 0.2s cubic-bezier(0.25, 0.46, 0.45, 0.94)' as any,
  },
  menuBtnActive: {
    backgroundColor: 'rgba(255, 45, 85, 0.15)',
    borderLeftWidth: 3,
    borderColor: '#FF2D55',
    paddingLeft: spacing.md - 3,
  },
  menuBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#8B92B3',
    flex: 1,
    transition: 'color 0.2s ease' as any,
  },
  menuBtnTextActive: {
    color: '#FF2D55',
    fontWeight: '800'
  },
  activeIndicatorDot: {
    width: 6,
    height: 6,
    borderRadius: 999,
    backgroundColor: '#FFF'
  },
  // Metrics Grid
  systemStatusGrid: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  statusGridItem: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.04)',
    paddingVertical: spacing.sm,
    alignItems: 'center',
    gap: 2
  },
  gridItemLabel: {
    fontSize: 8,
    color: '#8B92B3',
    fontWeight: '700',
    letterSpacing: 0.5
  },
  gridItemValue: {
    fontSize: 11,
    fontWeight: '800',
    color: '#FFF'
  },
  // Right side stretch content
  contentWorkspace: {
    flex: 1,
    height: '100%',
    backgroundColor: 'transparent'
  }
});
