import { Stack } from 'expo-router';
import { View } from 'react-native';
import { ErrorState } from '@/components/StateViews';
import { PrimaryButton } from '@/components/PrimaryButton';
import { useAuth } from '@/context/AuthContext';
import { signOut } from '@/services/auth';
import { spacing } from '@/theme';

export default function SessionProblem() {
  const { error, retry } = useAuth();
  return (
    <View style={{ flex: 1, justifyContent: 'center', gap: spacing.md, padding: spacing.lg }}>
      <Stack.Screen options={{ title: 'Connection problem', headerBackVisible: false }} />
      <ErrorState message={error ?? 'We could not load your account.'} onRetry={retry} />
      <PrimaryButton label="Log out" variant="outline" onPress={() => { signOut().catch(() => undefined); }} style={{ alignSelf: 'center' }} />
    </View>
  );
}
