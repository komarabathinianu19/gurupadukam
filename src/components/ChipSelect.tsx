import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '@/theme';

type Option = { id: string; label: string };
type Props = { label: string; options: Option[]; selected: string[]; onChange: (ids: string[]) => void; error?: string | null };

export function ChipSelect({ label, options, selected, onChange, error }: Props) {
  const toggle = (id: string) => onChange(selected.includes(id) ? selected.filter((s) => s !== id) : [...selected, id]);
  return (
    <View style={{ gap: 6 }}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.row}>
        {options.map((o) => {
          const on = selected.includes(o.id);
          return (
            <Pressable key={o.id} onPress={() => toggle(o.id)} accessibilityRole="checkbox" accessibilityState={{ checked: on }} style={[styles.chip, on && styles.on]}>
              <Text style={[styles.text, on && { color: colors.white }]}>{o.label}</Text>
            </Pressable>
          );
        })}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}
const styles = StyleSheet.create({
  label: { fontSize: 14, fontWeight: '600', color: colors.text },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: { minHeight: 40, paddingHorizontal: spacing.md, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.white, justifyContent: 'center' },
  on: { backgroundColor: colors.saffron, borderColor: colors.saffron },
  text: { fontSize: 14, fontWeight: '600', color: colors.text },
  error: { color: colors.danger, fontSize: 13 },
});
