import { Redirect, Stack, useSegments } from 'expo-router';
import { LoadingState } from '@/components/StateViews';
import { useAuth } from '@/context/AuthContext';
import { resolveRoute } from '@/utils/routing';

/**
 * Purohit-only area. The active screen must match the purohit's TRUSTED status:
 * payment_required/unpaid/pending/failed -> payment, suspended -> restricted, active+verified -> dashboard.
 * Devotees, guests and incomplete accounts are redirected away.
 */
export default function ProLayout() {
  const auth = useAuth();
  const segments = useSegments() as string[];
  if (auth.status === 'initializing') return <LoadingState />;
  const target = resolveRoute(auth);
  const expected = target === '/pro' ? '(dashboard)' : target.replace('/pro/', '');
  if (!target.startsWith('/pro') || segments[1] !== expected) return <Redirect href={target} />;
  return <Stack screenOptions={{ headerShown: false }} />;
}
