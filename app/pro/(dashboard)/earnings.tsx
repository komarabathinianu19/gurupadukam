import { View } from 'react-native';
import { EmptyState } from '@/components/StateViews';

export default function Earnings() {
  return (
    <View style={{ flex: 1, justifyContent: 'center' }}>
      <EmptyState icon="wallet-outline" title="No earnings recorded" message="Earnings will appear here once bookings are completed. Booking payments are not available yet, so nothing is shown." />
    </View>
  );
}
