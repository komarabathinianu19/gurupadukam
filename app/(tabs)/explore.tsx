import { useNetworkState } from 'expo-network';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PurohitCard } from '@/components/PurohitCard';
import { usePurohitActions } from '@/components/PurohitList';
import { SearchBar } from '@/components/SearchBar';
import { EmptyState, ErrorState, LoadingState, OfflineBanner } from '@/components/StateViews';
import { CATEGORIES } from '@/constants/categories';
import { usePurohits } from '@/hooks/usePurohits';
import { colors, radius, spacing, typography } from '@/theme';
import { filterPurohits } from '@/utils/search';

export default function ExploreScreen() {
  const actions = usePurohitActions();
  const net = useNetworkState();
  const { data, loading, error, reload } = usePurohits();
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState<string | null>(null);
  const items = useMemo(() => filterPurohits(data, query, cat), [data, query, cat]);

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      {net.isConnected === false ? <OfflineBanner /> : null}
      <View style={styles.head}>
        <Text style={typography.display}>Explore</Text>
        <SearchBar value={query} onChangeText={setQuery} />
      </View>
      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips} keyboardShouldPersistTaps="handled">
          {[{ id: null as string | null, name: 'All' }, ...CATEGORIES].map((c) => {
            const on = cat === c.id;
            return (
              <Pressable key={c.id ?? 'all'} onPress={() => setCat(c.id)} accessibilityRole="button" accessibilityState={{ selected: on }} style={[styles.chip, on && styles.chipOn]}>
                <Text style={[styles.chipText, on && { color: colors.white }]}>{c.name}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>
      {loading ? <LoadingState label="Finding purohits…" /> : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(p) => p.id}
          renderItem={({ item }) => <PurohitCard purohit={item} {...actions} />}
          contentContainerStyle={styles.list}
          ItemSeparatorComponent={() => <View style={{ height: spacing.md }} />}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          ListEmptyComponent={<EmptyState icon="magnify-close" title="No purohits found" message={data.length === 0 ? "No purohits have registered yet." : "Try a different search or service."} actionLabel="Reset filters" onAction={() => { setQuery(''); setCat(null); }} />}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  head: { padding: spacing.lg, gap: spacing.md },
  chips: { paddingHorizontal: spacing.lg, gap: spacing.sm, paddingBottom: spacing.md },
  chip: { minHeight: 40, paddingHorizontal: spacing.lg, borderRadius: radius.pill, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, justifyContent: 'center' },
  chipOn: { backgroundColor: colors.saffron, borderColor: colors.saffron },
  chipText: { fontSize: 14, fontWeight: '600', color: colors.text },
  list: { padding: spacing.lg, paddingTop: spacing.xs, paddingBottom: spacing.xxxl },
});
