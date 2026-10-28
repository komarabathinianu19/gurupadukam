import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { PrimaryButton } from '@/components/PrimaryButton';
import { EmptyState, ErrorState, LoadingState } from '@/components/StateViews';
import { getCategory } from '@/constants/categories';
import { useAuth } from '@/context/AuthContext';
import { catalogService } from '@/services/catalog';
import { colors, radius, spacing, typography } from '@/theme';
import type { Purohit } from '@/types';
import { initials } from '@/utils/format';

export default function PurohitScreen() {
  const router = useRouter();
  const { session } = useAuth();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [p, setP] = useState<Purohit | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    if (!id) return;
    setLoading(true);
    catalogService.getPurohit(id).then((r) => (setP(r), setError(null))).catch((e: unknown) => setError(e instanceof Error ? e.message : 'Failed to load')).finally(() => setLoading(false));
  }, [id]);
  useEffect(load, [load]);

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!p) return <EmptyState title="Profile not found" message="This purohit is no longer listed." actionLabel="Back to Explore" onAction={() => router.replace('/(tabs)/explore')} />;

  const book = () => (session ? Alert.alert('Coming soon', 'Online booking requests will be available in the next update.') : router.push('/welcome'));
  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Stack.Screen options={{ title: p.name }} />
      <View style={styles.hero}>
        <View style={styles.avatar}><Text style={styles.initials}>{initials(p.name)}</Text></View>
        <Text style={typography.title}>{p.name}</Text>
        <Text style={typography.subtitle}>{p.city}{p.experienceYears ? ` · ${p.experienceYears} years experience` : ''}</Text>
      </View>
      <View style={styles.card}><Text style={typography.label}>About</Text><Text style={typography.body}>{p.bio}</Text></View>
      <View style={styles.card}>
        <Text style={typography.label}>Services & starting prices</Text>
        {p.serviceIds.map((sid) => (
          <View key={sid} style={styles.line}>
            <Text style={[typography.body, { flex: 1 }]}>{getCategory(sid)?.name ?? sid}</Text>
            <Text style={styles.price}>{p.pricing[sid] ? `₹${p.pricing[sid]?.toLocaleString('en-IN')}` : '—'}</Text>
          </View>
        ))}
      </View>
      <View style={styles.card}><Text style={typography.label}>Service locations</Text><Text style={typography.body}>{p.serviceLocations.join(', ')}</Text></View>
      <View style={styles.card}><Text style={typography.label}>Languages</Text><Text style={typography.body}>{p.languages.join(', ')}</Text></View>
      <PrimaryButton label="Book Now" onPress={book} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.lg },
  hero: { alignItems: 'center', gap: spacing.sm, backgroundColor: colors.ivory, borderRadius: radius.lg, padding: spacing.xl, borderWidth: 1, borderColor: colors.border },
  avatar: { width: 88, height: 88, borderRadius: 44, backgroundColor: colors.maroon, alignItems: 'center', justifyContent: 'center' },
  initials: { color: colors.ivory, fontSize: 30, fontWeight: '700' },
  card: { backgroundColor: colors.white, borderRadius: radius.md, padding: spacing.lg, gap: spacing.xs, borderWidth: 1, borderColor: colors.border },
  line: { flexDirection: 'row', alignItems: 'center' },
  price: { fontWeight: '700', color: colors.maroon },
});
