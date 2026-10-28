import { Ionicons } from '@expo/vector-icons';
import type { ColorValue } from 'react-native';
import { Redirect, Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '@/context/AuthContext';
import { colors } from '@/theme';
import { resolveRoute } from '@/utils/routing';

type IconName = React.ComponentProps<typeof Ionicons>['name'];
const tab = (title: string, active: IconName, inactive: IconName) => ({
  title,
  tabBarIcon: ({ focused, color, size }: { focused: boolean; color: ColorValue; size: number }) => (
    <Ionicons name={focused ? active : inactive} size={size} color={color as string} />
  ),
});

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  const auth = useAuth();
  const target = resolveRoute(auth);
  // Purohits and incomplete accounts are routed to their own areas; the public home is for guests and devotees.
  if (auth.status === 'ready' && target !== '/(tabs)') return <Redirect href={target} />;
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.deepSaffron,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
        tabBarStyle: {
          backgroundColor: colors.white,
          borderTopColor: colors.border,
          height: 58 + insets.bottom,
          paddingBottom: insets.bottom + 6,
          paddingTop: 6,
        },
      }}
    >
      <Tabs.Screen name="index" options={tab('Home', 'home', 'home-outline')} />
      <Tabs.Screen name="explore" options={tab('Explore', 'compass', 'compass-outline')} />
      <Tabs.Screen name="bookings" options={tab('My Bookings', 'calendar', 'calendar-outline')} />
      <Tabs.Screen name="profile" options={tab('Profile', 'person', 'person-outline')} />
    </Tabs>
  );
}
