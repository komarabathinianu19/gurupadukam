import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { getCategory } from '@/constants/categories';
import { colors, radius, shadow, spacing, typography } from '@/theme';
import type { Booking, BookingStatus } from '@/types';
import { EmptyState } from './StateViews';

const FILTERS: { id: 'all' | BookingStatus; label: string }[] = [
  { id: 'all', label: 'All' }, { id: 'requested', label: 'Requested' }, { id: 'confirmed', label: 'Confirmed' },
  { id: 'completed', label: 'Completed' }, { id: 'cancelled', label: 'Cancelled' },
];

export function BookingList({ bookings, perspective }: { bookings: Booking[]; perspective: 'user' | 'purohit' }) {
  const [filter, setFilter] = useState<'all' | BookingStatus>('all');
  const shown = useMemo(() => bookings.filter((b) => filter === 'all' || b.status === filter), [bookings, filter]);
  return (
    <View style={{ gap: spacing.md }}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm }}>
        {FILTERS.map((f) => (
          <Pressable key={f.id} onPress={() => setFilter(f.id)} accessibilityRole="button" accessibilityState={{ selected: filter === f.id }} style={[styles.chip, filter === f.id && styles.on]}>
            <Text style={[styles.chipText, filter === f.id && { color: colors.white }]}>{f.label}</Text>
          </Pressable>
        ))}
      </ScrollView>
      {shown.length === 0 ? (
        <EmptyState
          icon="calendar-blank-outline"
          title={bookings.length === 0 ? 'No bookings yet' : 'No bookings in this filter'}
          message={bookings.length === 0 ? (perspective === 'user' ? 'Your booking requests and history will appear here.' : 'Booking requests from devotees will appear here.') : 'Try a different status filter.'}
        />
      ) : (
        shown.map((b) => (
          <View key={b.id} style={styles.card}>
            <Text style={styles.title}>{getCategory(b.serviceId)?.name ?? b.serviceId}</Text>
            <Text style={typography.caption}>{new Date(b.dateISO).toDateString()}</Text>
            <Text style={typography.caption}>{perspective === 'user' ? `Purohit: ${b.purohitName ?? '—'}` : `Customer: ${b.customerName ?? '—'}`}</Text>
            <Text style={styles.status}>{b.status.toUpperCase()}</Text>
          </View>
        ))
      )}
    </View>
  );
}
const styles = StyleSheet.create({
  chip: { minHeight: 40, paddingHorizontal: spacing.lg, borderRadius: radius.pill, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, justifyContent: 'center' },
  on: { backgroundColor: colors.saffron, borderColor: colors.saffron },
  chipText: { fontSize: 14, fontWeight: '600', color: colors.text },
  card: { backgroundColor: colors.white, borderRadius: radius.md, padding: spacing.lg, gap: 4, borderWidth: 1, borderColor: colors.border, ...shadow },
  title: { fontSize: 16, fontWeight: '700', color: colors.text },
  status: { alignSelf: 'flex-start', marginTop: 4, fontSize: 12, fontWeight: '700', color: colors.deepSaffron },
});
