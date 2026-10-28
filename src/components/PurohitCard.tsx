import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';
import { getCategory } from '@/constants/categories';
import { colors, radius, shadow, spacing, typography } from '@/theme';
import type { Purohit } from '@/types';
import { initials } from '@/utils/format';
import { PrimaryButton } from './PrimaryButton';

type Props = { purohit: Purohit; onView: (p: Purohit) => void; onBook: (p: Purohit) => void };

export function PurohitCard({ purohit: p, onView, onBook }: Props) {
  const services = p.serviceIds.map((id) => getCategory(id)?.name).filter((n): n is string => !!n);
  const prices = Object.values(p.pricing);
  const minPrice = prices.length ? Math.min(...prices) : null;
  const hasRating = typeof p.rating === 'number' && (p.reviewCount ?? 0) > 0;
  return (
    <View style={styles.card}>
      <View style={styles.top}>
        {p.photoUrl ? (
          <Image source={{ uri: p.photoUrl }} style={styles.avatar} contentFit="cover" accessibilityLabel={`${p.name} photo`} />
        ) : (
          <View style={[styles.avatar, styles.avatarFallback]}>
            <Text style={styles.initials}>{initials(p.name)}</Text>
          </View>
        )}
        <View style={{ flex: 1 }}>
          <View style={styles.nameRow}>
            <Text style={styles.name} numberOfLines={1}>{p.name}</Text>
            {p.isVerified ? <Ionicons name="checkmark-circle" size={18} color={colors.success} accessibilityLabel="Verified" /> : null}
          </View>
          <Text style={typography.caption}>
            {p.experienceYears ? `${p.experienceYears} yrs experience · ` : ''}{p.city}
          </Text>
          {hasRating ? (
            <Text style={typography.caption}>★ {p.rating?.toFixed(1)} ({p.reviewCount} reviews)</Text>
          ) : null}
          {minPrice !== null ? <Text style={styles.price}>Services from ₹{minPrice.toLocaleString('en-IN')}</Text> : null}
        </View>
      </View>
      <Text style={styles.services} numberOfLines={2}>{services.join(' · ')}</Text>
      <Text style={typography.caption}>Languages: {p.languages.join(', ')}</Text>
      <View style={styles.actions}>
        <PrimaryButton label="View Profile" variant="outline" onPress={() => onView(p)} style={{ flex: 1 }} />
        <PrimaryButton label="Book Now" onPress={() => onBook(p)} style={{ flex: 1 }} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.white, borderRadius: radius.md, padding: spacing.lg, gap: spacing.sm, borderWidth: 1, borderColor: colors.border, ...shadow },
  top: { flexDirection: 'row', gap: spacing.md },
  avatar: { width: 60, height: 60, borderRadius: 30 },
  avatarFallback: { backgroundColor: colors.maroon, alignItems: 'center', justifyContent: 'center' },
  initials: { color: colors.ivory, fontSize: 20, fontWeight: '700' },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  name: { fontSize: 17, fontWeight: '700', color: colors.text, flexShrink: 1 },
  price: { fontSize: 13, fontWeight: '700', color: colors.maroon, marginTop: 2 },
  services: { fontSize: 14, color: colors.deepSaffron, fontWeight: '600', marginTop: spacing.xs },
  actions: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.sm },
});
