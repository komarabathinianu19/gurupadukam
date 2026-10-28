import { Redirect, Stack } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import { colors } from '@/theme';
import { stackHeader } from '@/theme/navigation';
import { resolveRoute } from '@/utils/routing';

export default function AuthLayout() {
  const auth = useAuth();
  const target = resolveRoute(auth);
  // Signed-in users never sit on login/register screens; incomplete accounts may use the completion screens.
  if (auth.status === 'ready' && auth.firebaseUser && !target.startsWith('/(auth)')) return <Redirect href={target} />;
  return <Stack screenOptions={{ ...stackHeader, contentStyle: { backgroundColor: colors.background } }} />;
}
