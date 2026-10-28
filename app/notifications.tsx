import { useCallback, useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { LoginRequired } from '@/components/LoginRequired';
import { EmptyState, ErrorState, LoadingState } from '@/components/StateViews';
import { useAuth } from '@/context/AuthContext';
import { listNotifications, markRead } from '@/services/notifications';
import { colors, radius, spacing, typography } from '@/theme';
import type { AppNotification } from '@/types';

export default function NotificationsScreen() {
  const { session } = useAuth();
  const [items, setItems] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const load = useCallback(() => {
    if (!session) return;
    setLoading(true);
    listNotifications(session.uid).then((d) => (setItems(d), setError(null))).catch((e: unknown) => setError(e instanceof Error ? e.message : 'Failed to load')).finally(() => setLoading(false));
  }, [session]);
  useEffect(load, [load]);

  if (!session) return <LoginRequired icon="bell-outline" title="Log in to see notifications" message="Booking confirmations and updates will appear here." />;
  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={load} />;
  return (
    <FlatList
      data={items}
      keyExtractor={(n) => n.id}
      contentContainerStyle={{ padding: spacing.lg, gap: spacing.md, flexGrow: 1 }}
      ListEmptyComponent={<EmptyState icon="bell-outline" title="No notifications yet" message="Booking confirmations and updates will appear here." />}
      renderItem={({ item }) => (
        <Pressable onPress={() => { markRead(item.id).then(() => setItems((l) => l.map((n) => (n.id === item.id ? { ...n, read: true } : n)))).catch(() => undefined); }} style={[styles.card, !item.read && { borderColor: colors.saffron }]}>
          <View><Text style={typography.label}>{item.title}</Text><Text style={typography.body}>{item.body}</Text></View>
        </Pressable>
      )}
    />
  );
}
const styles = StyleSheet.create({ card: { backgroundColor: colors.white, borderRadius: radius.md, padding: spacing.lg, borderWidth: 1, borderColor: colors.border } });
