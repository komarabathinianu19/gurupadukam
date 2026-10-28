import { useNetworkState } from 'expo-network';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader } from '@/components/AppHeader';
import { CategoryCard } from '@/components/CategoryCard';
import { HowItWorks } from '@/components/HowItWorks';
import { LocationSheet } from '@/components/LocationSheet';
import { PromoBanner } from '@/components/PromoBanner';
import { PurohitStack } from '@/components/PurohitList';
import { SearchBar } from '@/components/SearchBar';
import { SectionHeader } from '@/components/SectionHeader';
import { EmptyState, ErrorState, LoadingState, OfflineBanner } from '@/components/StateViews';
import { CATEGORIES } from '@/constants/categories';
import { useAuth } from '@/context/AuthContext';
import { useLocation } from '@/context/LocationContext';
import { usePurohits } from '@/hooks/usePurohits';
import { colors, radius, spacing, typography } from '@/theme';
import type { ServiceCategory } from '@/types';
import { filterPurohits, searchCategories } from '@/utils/search';

const PAD = spacing.lg;
const GAP = spacing.md;

export default function HomeScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { session } = useAuth();
  const { city, setCity } = useLocation();
  const net = useNetworkState();
  const { data, loading, error, reload } = usePurohits();
  const [query, setQuery] = useState('');
  const [sheet, setSheet] = useState(false);

  const cardW = Math.floor((width - PAD * 2 - GAP) / 2);
  const searching = query.trim().length > 0;
  const catResults = useMemo(() => searchCategories(query), [query]);
  const purohitResults = useMemo(() => filterPurohits(data, query), [data, query]);
  const openCategory = (c: ServiceCategory) => router.push(`/category/${c.id}`);
  const offline = net.isConnected === false;

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      {offline ? <OfflineBanner /> : null}
      <AppHeader
        city={city}
        loggedIn={!!session}
        onLocation={() => setSheet(true)}
        onNotifications={() => router.push('/notifications')}
        onProfile={() => router.push(session ? '/(tabs)/profile' : '/welcome')}
      />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" showsVerticalScrollIndicator={false}>
        <View style={styles.welcome}>
          <Text style={typography.display}>Namaste 🙏</Text>
          <Text style={styles.welcomeLine}>Bring blessings to every special occasion.</Text>
          <Text style={typography.subtitle}>Find experienced purohits for your sacred ceremonies.</Text>
        </View>

        <SearchBar value={query} onChangeText={setQuery} />

        {searching ? (
          <View style={{ gap: spacing.lg }}>
            {catResults.length > 0 ? (
              <View>
                <SectionHeader title="Services" />
                <View style={styles.grid}>
                  {catResults.map((c) => <CategoryCard key={c.id} category={c} width={cardW} onPress={openCategory} />)}
                </View>
              </View>
            ) : null}
            {purohitResults.length > 0 ? (
              <View>
                <SectionHeader title="Purohits" />
                <PurohitStack items={purohitResults} />
              </View>
            ) : null}
            {catResults.length === 0 && purohitResults.length === 0 && !loading ? (
              <EmptyState icon="magnify-close" title="No results found" message={`We couldn’t find anything for “${query.trim()}”. Try a puja name, city or language.`} actionLabel="Clear search" onAction={() => setQuery('')} />
            ) : null}
          </View>
        ) : (
          <>
            <PromoBanner onPress={() => router.push('/(tabs)/explore')} />

            <View>
              <SectionHeader title="Explore Sacred Services" />
              <View style={styles.grid}>
                {CATEGORIES.map((c) => <CategoryCard key={c.id} category={c} width={cardW} onPress={openCategory} />)}
              </View>
            </View>

            <View>
              <SectionHeader title="Trusted Purohits" subtitle="Find the right guide for your sacred occasion." actionLabel="See all" onAction={() => router.push('/(tabs)/explore')} />
              {loading ? <LoadingState label="Finding purohits…" /> : null}
              {!loading && error ? <ErrorState message={offline ? 'You appear to be offline. Check your connection and try again.' : error} onRetry={reload} /> : null}
              {!loading && !error && data.length === 0 ? <EmptyState title="No purohits registered yet" message="Active purohits will appear here as they join Gurupadukam." /> : null}
              {!loading && !error && data.length > 0 ? <PurohitStack items={data.slice(0, 3)} /> : null}
            </View>

            <View>
              <SectionHeader title="How it works" />
              <HowItWorks />
            </View>
          </>
        )}
      </ScrollView>
      <LocationSheet visible={sheet} selected={city} onSelect={(c) => { setCity(c); setSheet(false); }} onClose={() => setSheet(false)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  content: { padding: PAD, paddingBottom: spacing.xxxl, gap: spacing.xxl },
  welcome: { backgroundColor: colors.ivory, borderRadius: radius.lg, padding: spacing.xl, gap: 6, borderWidth: 1, borderColor: colors.border },
  welcomeLine: { fontSize: 17, fontWeight: '600', color: colors.maroon },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: GAP },
});
