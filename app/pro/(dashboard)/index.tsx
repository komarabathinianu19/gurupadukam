import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { getCategory } from '@/constants/categories';
import { PrimaryButton } from '@/components/PrimaryButton';
import { EmptyState, ErrorState, LoadingState } from '@/components/StateViews';
import { useAuth } from '@/context/AuthContext';
import { useBookings } from '@/hooks/useBookings';
import { colors, radius, shadow, spacing, typography } from '@/theme';

export default function Overview() {
  const router = useRouter();
  const { firebaseUser, purohitProfile } = useAuth();
  const { data, loading, error, reload } = useBookings('purohit', firebaseUser?.uid);
  const today = new Date().toISOString().slice(0, 10);
  const upcoming = data.filter((b) => b.status === 'confirmed' && b.dateISO.slice(0, 10) >= today).sort((a, b) => a.dateISO.localeCompare(b.dateISO));
  const count = (s: string) => data.filter((b) => b.status === s).length;
  const stats = [['Total', data.length], ['Requested', count('requested')], ['Confirmed', count('confirmed')], ['Completed', count('completed')]] as const;

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={typography.display}>Namaste, {purohitProfile?.name.split(' ')[0]}</Text>
      <View style={styles.status}><Text style={styles.statusText}>● Account active · Registration payment verified</Text></View>
      <Text style={typography.title}>Booking statistics</Text>
      {loading ? <LoadingState /> : error ? <ErrorState message={error} onRetry={reload} /> : (
        <View style={styles.grid}>
          {stats.map(([l, n]) => (<View key={l} style={styles.stat}><Text style={styles.num}>{n}</Text><Text style={typography.caption}>{l}</Text></View>))}
        </View>
      )}
      <Text style={typography.title}>Upcoming appointments</Text>
      {!loading && !error ? (upcoming.length === 0 ? (
        <EmptyState icon="calendar-blank-outline" title="No upcoming appointments" message="Confirmed bookings will appear here." />
      ) : upcoming.slice(0, 5).map((b) => (
        <View key={b.id} style={styles.card}><Text style={typography.label}>{getCategory(b.serviceId)?.name ?? b.serviceId}</Text><Text style={typography.caption}>{new Date(b.dateISO).toDateString()}</Text></View>
      ))) : null}
      <PrimaryButton label="Manage services, areas & pricing" onPress={() => router.push('/pro/edit-profile')} />
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.lg, backgroundColor: colors.background },
  status: { alignSelf: 'flex-start', backgroundColor: '#E4F3EA', borderRadius: radius.pill, paddingHorizontal: spacing.md, paddingVertical: 6 },
  statusText: { color: colors.success, fontWeight: '700', fontSize: 13 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  stat: { width: '47%', backgroundColor: colors.white, borderRadius: radius.md, padding: spacing.lg, borderWidth: 1, borderColor: colors.border, ...shadow },
  num: { fontSize: 28, fontWeight: '800', color: colors.maroon },
  card: { backgroundColor: colors.white, borderRadius: radius.md, padding: spacing.lg, borderWidth: 1, borderColor: colors.border },
});
