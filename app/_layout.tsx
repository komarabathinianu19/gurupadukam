import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from '@/context/AuthContext';
import { LocationProvider } from '@/context/LocationContext';
import { colors } from '@/theme';
import { stackHeader } from '@/theme/navigation';

SplashScreen.preventAutoHideAsync().catch(() => undefined);

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <LocationProvider>
          <StatusBar style="auto" />
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
            <Stack.Screen name="index" options={{ animation: 'fade' }} />
            <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
            <Stack.Screen name="(auth)" />
            <Stack.Screen name="account" />
            <Stack.Screen name="pro" options={{ animation: 'fade' }} />
            <Stack.Screen name="category/[id]" options={{ ...stackHeader, title: 'Service' }} />
            <Stack.Screen name="purohit/[id]" options={{ ...stackHeader, title: 'Purohit Profile' }} />
            <Stack.Screen name="notifications" options={{ ...stackHeader, title: 'Notifications' }} />
          </Stack>
        </LocationProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
