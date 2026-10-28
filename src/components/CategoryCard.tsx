import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, shadow, spacing } from '@/theme';
import type { ServiceCategory } from '@/types';

type Props = { category: ServiceCategory; width: number; onPress: (c: ServiceCategory) => void };

export function CategoryCard({ category, width, onPress }: Props) {
  return (
    <Pressable
      onPress={() => onPress(category)}
      accessibilityRole="button"
      accessibilityLabel={category.name}
      android_ripple={{ color: colors.saffronTint }}
      style={({ pressed }) => [styles.card, { width }, pressed && { opacity: 0.8, transform: [{ scale: 0.98 }] }]}
    >
      <View style={styles.icon}>
        <MaterialCommunityIcons name={category.icon} size={28} color={colors.deepSaffron} />
      </View>
      <Text style={styles.name} numberOfLines={2}>{category.name}</Text>
      <Text style={styles.tag} numberOfLines={1}>{category.tagline}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { height: 140, backgroundColor: colors.white, borderRadius: radius.md, padding: spacing.md, borderWidth: 1, borderColor: colors.border, overflow: 'hidden', ...shadow },
  icon: { width: 52, height: 52, borderRadius: 26, backgroundColor: colors.saffronTint, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.sm },
  name: { fontSize: 15, fontWeight: '700', color: colors.text, lineHeight: 19 },
  tag: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
});
