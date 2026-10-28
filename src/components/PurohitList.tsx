import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { useAuth } from '@/context/AuthContext';
import { spacing } from '@/theme';
import type { Purohit } from '@/types';
import { PurohitCard } from './PurohitCard';

/** Shared navigation handlers for purohit cards. */
export function usePurohitActions() {
  const router = useRouter();
  const { session } = useAuth();
  return {
    onView: (p: Purohit) => router.push(`/purohit/${p.id}`),
    onBook: (p: Purohit) => (session ? router.push(`/purohit/${p.id}`) : router.push('/welcome')),
  };
}

export function PurohitStack({ items }: { items: Purohit[] }) {
  const actions = usePurohitActions();
  return (
    <View style={{ gap: spacing.md }}>
      {items.map((p) => <PurohitCard key={p.id} purohit={p} {...actions} />)}
    </View>
  );
}
