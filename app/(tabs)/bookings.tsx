import { SafeAreaView } from 'react-native-safe-area-context';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { BookingList } from '@/components/BookingList';
import { LoginRequired } from '@/components/LoginRequired';
import { ErrorState, LoadingState } from '@/components/StateViews';
import { useAuth } from '@/context/AuthContext';
import { useBookings } from '@/hooks/useBookings';
import { colors, spacing, typography } from '@/theme';

export default function BookingsScreen() {
  const { session } = useAuth();
  const { data, loading, error, reload } = useBookings('user', session?.uid);
  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <Text style={[typography.display, styles.title]}>My Bookings</Text>
      {!session ? (
        <LoginRequired icon="calendar-lock-outline" title="Log in to see your bookings" message="Track booking requests, confirmations and history once you sign in." />
      ) : loading ? <LoadingState /> : error ? <ErrorState message={error} onRetry={reload} /> : (
        <ScrollView contentContainerStyle={{ padding: spacing.lg }}><BookingList bookings={data} perspective="user" /></ScrollView>
      )}
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({ root: { flex: 1, backgroundColor: colors.background }, title: { padding: spacing.lg } });
