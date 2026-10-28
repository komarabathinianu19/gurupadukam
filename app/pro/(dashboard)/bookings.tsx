import { ScrollView } from 'react-native';
import { BookingList } from '@/components/BookingList';
import { ErrorState, LoadingState } from '@/components/StateViews';
import { useAuth } from '@/context/AuthContext';
import { useBookings } from '@/hooks/useBookings';
import { spacing } from '@/theme';

export default function ProBookings() {
  const { firebaseUser } = useAuth();
  const { data, loading, error, reload } = useBookings('purohit', firebaseUser?.uid);
  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  return <ScrollView contentContainerStyle={{ padding: spacing.lg }}><BookingList bookings={data} perspective="purohit" /></ScrollView>;
}
