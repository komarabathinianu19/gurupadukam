import { Stack } from 'expo-router';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Logo } from '@/components/Logo';
import { Notice } from '@/components/Notice';
import { PhoneAuthCard } from '@/components/PhoneAuthCard';
import { useAuth } from '@/context/AuthContext';
import { NOT_CONFIGURED_MESSAGE } from '@/services/config';
import { colors, spacing, typography } from '@/theme';

export default function Welcome() {
  const { configured } = useAuth();
  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.background }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Stack.Screen options={{ title: 'Log in or sign up' }} />
      <ScrollView contentContainerStyle={styles.wrap} keyboardShouldPersistTaps="handled">
        <View style={{ alignItems: 'center', gap: spacing.sm }}>
          <Logo size={96} />
          <Text style={typography.display}>Gurupadukam</Text>
        </View>
        {!configured ? <Notice tone="error" text={NOT_CONFIGURED_MESSAGE} /> : null}
        <PhoneAuthCard />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
const styles = StyleSheet.create({ wrap: { padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xxxl * 2 } });
