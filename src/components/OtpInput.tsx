import { useEffect, useRef, type ComponentRef } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors, radius } from '@/theme';
import { OTP_LENGTH } from '@/utils/validation';

type Props = { value: string; onChange: (v: string) => void; onComplete?: (v: string) => void; error?: boolean; autoFocus?: boolean };

/**
 * Six OTP boxes backed by one hidden input, so Android/iOS keyboards can offer the received SMS code
 * (autoComplete="sms-otp" / textContentType="oneTimeCode"). Calls onComplete as soon as all digits are in.
 */
export function OtpInput({ value, onChange, onComplete, error, autoFocus }: Props) {
  const ref = useRef<ComponentRef<typeof TextInput>>(null);
  useEffect(() => {
    if (autoFocus) setTimeout(() => ref.current?.focus(), 150);
  }, [autoFocus]);
  const set = (t: string) => {
    const v = t.replace(/\D/g, '').slice(0, OTP_LENGTH);
    onChange(v);
    if (v.length === OTP_LENGTH) onComplete?.(v);
  };
  return (
    <Pressable onPress={() => ref.current?.focus()} accessibilityLabel="One-time password" style={styles.row}>
      {Array.from({ length: OTP_LENGTH }, (_, i) => {
        const active = i === Math.min(value.length, OTP_LENGTH - 1);
        return (
          <View key={i} style={[styles.box, active && styles.active, !!error && styles.error]}>
            <Text style={styles.digit}>{value[i] ?? ''}</Text>
          </View>
        );
      })}
      <TextInput
        ref={ref}
        value={value}
        onChangeText={set}
        keyboardType="number-pad"
        maxLength={OTP_LENGTH}
        autoComplete="sms-otp"
        textContentType="oneTimeCode"
        importantForAutofill="yes"
        caretHidden
        style={styles.hidden}
      />
    </Pressable>
  );
}
const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  box: { flex: 1, height: 54, borderRadius: radius.md, borderWidth: 1.5, borderColor: colors.border, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  active: { borderColor: colors.saffron },
  error: { borderColor: colors.danger },
  digit: { fontSize: 22, fontWeight: '700', color: colors.text },
  hidden: { position: 'absolute', opacity: 0, width: '100%', height: '100%' },
});
