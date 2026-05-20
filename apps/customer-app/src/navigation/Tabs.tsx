import React from 'react';
import { Platform, useWindowDimensions } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import HomeMapScreen from '../screens/customer/HomeMapScreen';
import HistoryScreen from '../screens/customer/HistoryScreen';
import ProfileWalletScreen from '../screens/customer/ProfileWalletScreen';
import WalletScreen from '../screens/customer/WalletScreen';
import SettingsScreen from '../screens/customer/SettingsScreen';
import { colors } from '../theme/tokens';
import { IconSymbol } from '../components/ui/icon-symbol';

export type TabParamList = {
  Home: undefined;
  History: undefined;
  Wallet: undefined;
  Profile: undefined;
  Settings: undefined;
};

const Tab = createBottomTabNavigator<TabParamList>();

const Tabs = () => {
  const { width } = useWindowDimensions();
  const isDesktop = Platform.OS === 'web' && width > 768;

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.brand600,
        tabBarInactiveTintColor: colors.muted,
        tabBarHideOnKeyboard: true,
        tabBarStyle: {
          display: isDesktop ? 'none' : 'flex',
          backgroundColor: colors.white,
          borderTopColor: 'transparent',
          borderTopWidth: 0,
          height: Platform.select({ ios: 88, default: 68 }),
          paddingBottom: Platform.select({ ios: 24, default: 10 }),
          paddingTop: 8,
          shadowColor: '#000',
          shadowOpacity: 0.08,
          shadowRadius: 20,
          shadowOffset: { width: 0, height: -4 },
          elevation: 12,
        },

        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
          letterSpacing: 0.2
        },
        tabBarItemStyle: {
          gap: 2,
          ...Platform.select({
            web: { cursor: 'pointer' } as any,
            default: {}
          })
        }
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeMapScreen}
        options={{
          title: 'Trang chủ',
          tabBarLabel: 'Trang chủ',
          tabBarIcon: ({ color }) => <IconSymbol size={24} name="house.fill" color={color} />
        }}
      />
      <Tab.Screen
        name="History"
        component={HistoryScreen}
        options={{
          title: 'Lịch sử',
          tabBarLabel: 'Lịch sử',
          tabBarIcon: ({ color }) => <IconSymbol size={24} name="clock.fill" color={color} />
        }}
      />
      <Tab.Screen
        name="Wallet"
        component={WalletScreen}
        options={{
          title: 'Ví',
          tabBarLabel: 'Ví',
          tabBarIcon: ({ color }) => <IconSymbol size={24} name="creditcard.fill" color={color} />
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileWalletScreen}
        options={{
          title: 'Tài khoản',
          tabBarLabel: 'Tài khoản',
          tabBarIcon: ({ color }) => <IconSymbol size={24} name="person.fill" color={color} />
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          title: 'Cài đặt',
          tabBarLabel: 'Cài đặt',
          tabBarIcon: ({ color }) => <IconSymbol size={24} name="gearshape.fill" color={color} />
        }}
      />
    </Tab.Navigator>
  );
};

export default Tabs;
