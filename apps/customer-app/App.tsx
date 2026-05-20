import React from 'react';
import { Platform } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import RootNavigator from './src/navigation/RootNavigator';
import { ToastProvider } from './src/hooks/useToast';
import { CustomerProvider } from './src/store/customerStore';
import { WebResponsiveWrapper } from './src/components/common/WebResponsiveWrapper';
import { navigationRef } from './src/utils/navigation';

export default function App() {
  React.useEffect(() => {
    if (Platform.OS === 'web') {
      const style = document.createElement('style');
      style.type = 'text/css';
      style.appendChild(document.createTextNode(`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        * {
          font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif !important;
        }
      `));
      document.head.appendChild(style);
    }
  }, []);

  return (
    <SafeAreaProvider>
      <CustomerProvider>
        <ToastProvider>
          <WebResponsiveWrapper>
            <NavigationContainer ref={navigationRef}>
              <StatusBar style="dark" />
              <RootNavigator />
            </NavigationContainer>
          </WebResponsiveWrapper>
        </ToastProvider>
      </CustomerProvider>
    </SafeAreaProvider>
  );
}



