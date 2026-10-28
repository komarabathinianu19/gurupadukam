import { MaterialCommunityIcons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing, typography } from '@/theme';
import type { IconName } from '@/types';

const STEPS: { icon: IconName; text: string }[] = [
  { icon: 'magnify', text: 'Explore services and purohits.' },
  { icon: 'calendar-check-outline', text: 'Select a purohit and choose a suitable date.' },
  { icon: 'bell-check-outline', text: 'Receive booking confirmation and updates.' },
];

export function HowItWorks() {
  return (
    <View style={styles.wrap}>
      {STEPS.map((s, i) => (
        <View key={s.text} style={styles.step}>
          <View style={styles.icon}>
            <MaterialCommunityIcons name={s.icon} size={24} color={colors.white} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.num}>Step {i + 1}</Text>
            <Text style={typography.body}>{s.text}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { backgroundColor: colors.ivory, borderRadius: radius.md, padding: spacing.lg, gap: spacing.lg, borderWidth: 1, borderColor: colors.border },
  step: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  icon: { width: 46, height: 46, borderRadius: 23, backgroundColor: colors.saffron, alignItems: 'center', justifyContent: 'center' },
  num: { fontSize: 12, fontWeight: '700', color: colors.deepSaffron, letterSpacing: 0.5, textTransform: 'uppercase' },
});
