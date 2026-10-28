import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '@/theme';

export function Notice({ tone = 'info', text }: { tone?: 'info' | 'error' | 'success'; text: string }) {
  const c = tone === 'error' ? colors.danger : tone === 'success' ? colors.success : colors.deepSaffron;
  const bg = tone === 'error' ? '#FBE4E2' : tone === 'success' ? '#E4F3EA' : colors.saffronTint;
  return (
    <View style={[styles.box, { backgroundColor: bg }]} accessibilityRole={tone === 'error' ? 'alert' : undefined}>
      <Ionicons name={tone === 'error' ? 'alert-circle' : tone === 'success' ? 'checkmark-circle' : 'information-circle'} size={20} color={c} />
      <Text style={[styles.text, { color: colors.text }]}>{text}</Text>
    </View>
  );
}
const styles = StyleSheet.create({
  box: { flexDirection: 'row', gap: spacing.sm, padding: spacing.md, borderRadius: radius.md, alignItems: 'flex-start' },
  text: { flex: 1, fontSize: 14, lineHeight: 20 },
});
