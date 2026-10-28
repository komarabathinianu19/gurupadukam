import { Redirect, Stack } from 'expo-router';
import { LoadingState } from '@/components/StateViews';
import { useAuth } from '@/context/AuthContext';
import { colors } from '@/theme';
import { stackHeader } from '@/theme/navigation';

/** Devotee-only area. */
export default function AccountLayout() {
  const auth = useAuth();
  if (auth.status === 'initializing') return <LoadingState />;
  if (auth.role !== 'user') return <Redirect href="/(tabs)" />;
  return <Stack screenOptions={{ ...stackHeader, contentStyle: { backgroundColor: colors.background } }} />;
}
