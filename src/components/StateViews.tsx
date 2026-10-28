import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing, typography } from '@/theme';
import type { IconName } from '@/types';
import { PrimaryButton } from './PrimaryButton';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export function LoadingState({ label = 'Loading…' }: { label?: string }) {
  return (
    <View style={styles.center} accessibilityLiveRegion="polite">
      <ActivityIndicator size="large" color={colors.saffron} />
      <Text style={[typography.caption, { marginTop: spacing.md }]}>{label}</Text>
    </View>
  );
}

type EmptyProps = { icon?: IconName; title: string; message?: string; actionLabel?: string; onAction?: () => void };

export function EmptyState({ icon = 'flower-outline', title, message, actionLabel, onAction }: EmptyProps) {
  return (
    <View style={styles.center}>
      <View style={styles.iconWrap}>
        <MaterialCommunityIcons name={icon} size={34} color={colors.deepSaffron} />
      </View>
      <Text style={[typography.title, styles.text]}>{title}</Text>
      {message ? <Text style={[typography.subtitle, styles.text]}>{message}</Text> : null}
      {actionLabel && onAction ? <PrimaryButton label={actionLabel} onPress={onAction} style={{ marginTop: spacing.lg }} /> : null}
    </View>
  );
}

export function ErrorState({ message = 'Something went wrong.', onRetry }: { message?: string; onRetry?: () => void }) {
  return (
    <View style={styles.center} accessibilityRole="alert">
      <View style={[styles.iconWrap, { backgroundColor: '#FBE4E2' }]}>
        <Ionicons name="alert-circle-outline" size={34} color={colors.danger} />
      </View>
      <Text style={[typography.title, styles.text]}>We hit a snag</Text>
      <Text style={[typography.subtitle, styles.text]}>{message}</Text>
      {onRetry ? <PrimaryButton label="Try again" onPress={onRetry} style={{ marginTop: spacing.lg }} /> : null}
    </View>
  );
}

export function OfflineBanner() {
  return (
    <View style={styles.offline} accessibilityRole="alert">
      <Ionicons name="cloud-offline-outline" size={16} color={colors.white} />
      <Text style={styles.offlineText}>You are offline. Some features may be unavailable.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center', padding: spacing.xxl },
  iconWrap: { width: 72, height: 72, borderRadius: 36, backgroundColor: colors.saffronTint, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.lg },
  text: { textAlign: 'center', marginTop: spacing.xs },
  offline: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm, backgroundColor: colors.maroon, paddingVertical: spacing.sm, paddingHorizontal: spacing.lg },
  offlineText: { color: colors.white, fontSize: 13 },
});
