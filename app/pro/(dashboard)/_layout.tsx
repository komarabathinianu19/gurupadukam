import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import type { ColorValue } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts } from '@/theme';

type IconName = React.ComponentProps<typeof Ionicons>['name'];
const tab = (title: string, active: IconName, inactive: IconName) => ({
  title,
  tabBarIcon: ({ focused, color, size }: { focused: boolean; color: ColorValue; size: number }) => <Ionicons name={focused ? active : inactive} size={size} color={color as string} />,
});

export default function DashboardLayout() {
  const insets = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        headerShown: true,
        headerStyle: { backgroundColor: colors.ivory },
        headerTitleStyle: { fontFamily: fonts.heading, color: colors.text },
        headerShadowVisible: false,
        tabBarActiveTintColor: colors.deepSaffron,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
        tabBarStyle: { backgroundColor: colors.white, borderTopColor: colors.border, height: 58 + insets.bottom, paddingBottom: insets.bottom + 6, paddingTop: 6 },
      }}
    >
      <Tabs.Screen name="index" options={tab('Dashboard', 'grid', 'grid-outline')} />
      <Tabs.Screen name="bookings" options={tab('My Bookings', 'calendar', 'calendar-outline')} />
      <Tabs.Screen name="earnings" options={tab('Earnings', 'wallet', 'wallet-outline')} />
      <Tabs.Screen name="profile" options={tab('Profile', 'person', 'person-outline')} />
      <Tabs.Screen name="edit-profile" options={{ href: null, title: 'Edit profile & services' }} />
      <Tabs.Screen name="settings" options={{ href: null, title: 'Settings' }} />
    </Tabs>
  );
}
