import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { PurohitStack } from '@/components/PurohitList';
import { EmptyState, ErrorState, LoadingState } from '@/components/StateViews';
import { getCategory } from '@/constants/categories';
import { usePurohits } from '@/hooks/usePurohits';
import { colors, radius, spacing, typography } from '@/theme';
import { filterPurohits } from '@/utils/search';

export default function CategoryScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const category = id ? getCategory(id) : undefined;
  const { data, loading, error, reload } = usePurohits();

  if (!category) {
    return (
      <>
        <Stack.Screen options={{ title: 'Service' }} />
        <EmptyState title="Service not found" message="This service is not available." actionLabel="Go to Home" onAction={() => router.replace('/(tabs)')} />
      </>
    );
  }
  const items = filterPurohits(data, '', category.id);
  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Stack.Screen options={{ title: category.name }} />
      <View style={styles.hero}>
        <View style={styles.icon}><MaterialCommunityIcons name={category.icon} size={32} color={colors.deepSaffron} /></View>
        <View style={{ flex: 1 }}>
          <Text style={typography.title}>{category.name}</Text>
          <Text style={typography.subtitle}>{category.tagline}</Text>
        </View>
      </View>
      <Text style={typography.label}>Purohits offering this service</Text>
      {loading ? <LoadingState label="Finding purohits…" /> : null}
      {!loading && error ? <ErrorState message={error} onRetry={reload} /> : null}
      {!loading && !error && items.length === 0 ? <EmptyState title="No purohits yet" message="No purohits offer this service yet. Please check back soon." actionLabel="Browse all purohits" onAction={() => router.push('/(tabs)/explore')} /> : null}
      {!loading && !error && items.length > 0 ? <PurohitStack items={items} /> : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.lg },
  hero: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: colors.ivory, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.border },
  icon: { width: 60, height: 60, borderRadius: 30, backgroundColor: colors.saffronTint, alignItems: 'center', justifyContent: 'center' },
});
