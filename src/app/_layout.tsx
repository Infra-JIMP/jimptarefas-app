import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import * as SplashScreen from 'expo-splash-screen';
import { useColorScheme } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { AccountPicker } from '@/components/account-picker';
import AppTabs from '@/components/app-tabs';
import { AccountProvider } from '@/context/account-context';

SplashScreen.preventAutoHideAsync();

export default function TabLayout() {
  const colorScheme = useColorScheme();
  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <AccountProvider>
        <AnimatedSplashOverlay />
        <AppTabs />
        <AccountPicker />
      </AccountProvider>
    </ThemeProvider>
  );
}
