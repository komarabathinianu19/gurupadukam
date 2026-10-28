import { ActivityIndicator, Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';
import { colors, MIN_TOUCH, radius, spacing } from '@/theme';

type Props = {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'outline' | 'light';
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function PrimaryButton({ label, onPress, variant = 'primary', loading, disabled, style }: Props) {
  const off = disabled || loading;
  const text = variant === 'primary' ? colors.white : variant === 'light' ? colors.maroon : colors.deepSaffron;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!off }}
      disabled={off}
      onPress={onPress}
      android_ripple={{ color: 'rgba(0,0,0,0.12)' }}
      style={({ pressed }) => [
        styles.base,
        variant === 'primary' && { backgroundColor: colors.saffron },
        variant === 'light' && { backgroundColor: colors.ivory },
        variant === 'outline' && { borderWidth: 1.5, borderColor: colors.saffron, backgroundColor: 'transparent' },
        off && { opacity: 0.5 },
        pressed && { opacity: 0.85 },
        style,
      ]}
    >
      {loading ? <ActivityIndicator color={text} /> : <Text style={[styles.label, { color: text }]}>{label}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { minHeight: MIN_TOUCH, borderRadius: radius.pill, paddingHorizontal: spacing.xl, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  label: { fontSize: 15, fontWeight: '700' },
});
