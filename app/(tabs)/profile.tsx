import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Logo } from '@/components/Logo';
import { Notice } from '@/components/Notice';
import { PrimaryButton } from '@/components/PrimaryButton';
import { useAuth } from '@/context/AuthContext';
import { signOut } from '@/services/auth';
import { NOT_CONFIGURED_MESSAGE } from '@/services/config';
import { colors, radius, spacing, typography } from '@/theme';

export default function ProfileScreen() {
  const router = useRouter();
  const { configured, session, userProfile } = useAuth();
  const rows = [
    { icon: 'create-outline' as const, label: 'Edit profile', to: '/account/edit-profile' },
    { icon: 'notifications-outline' as const, label: 'Notifications', to: '/notifications' },
    { icon: 'settings-outline' as const, label: 'Settings', to: '/account/settings' },
  ];
  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={typography.display}>Profile</Text>
        {!configured ? <Notice tone="error" text={NOT_CONFIGURED_MESSAGE} /> : null}
        <View style={styles.card}>
          <Logo size={88} />
          {session && userProfile ? (
            <>
              <Text style={typography.title}>{userProfile.name}</Text>
              <Text style={typography.caption}>{userProfile.phone}</Text>
            </>
          ) : (
            <>
              <Text style={typography.title}>Welcome to Gurupadukam</Text>
              <Text style={[typography.subtitle, { textAlign: 'center' }]}>Log in to manage your profile and bookings.</Text>
              <PrimaryButton label="Log in or sign up" onPress={() => router.push('/welcome')} />
            </>
          )}
        </View>
        {session && userProfile ? (
          <>
            <View style={styles.list}>
              {rows.map((r) => (
                <Pressable key={r.label} onPress={() => router.push(r.to)} accessibilityRole="button" style={styles.row}>
                  <Ionicons name={r.icon} size={22} color={colors.deepSaffron} />
                  <Text style={styles.rowText}>{r.label}</Text>
                  <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
                </Pressable>
              ))}
            </View>
            <PrimaryButton label="Log out" variant="outline" onPress={() => { signOut().catch(() => undefined); }} />
          </>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.lg },
  card: { backgroundColor: colors.white, borderRadius: radius.lg, padding: spacing.xl, alignItems: 'center', gap: spacing.sm, borderWidth: 1, borderColor: colors.border },
  list: { backgroundColor: colors.white, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border },
  row: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingHorizontal: spacing.lg, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  rowText: { flex: 1, fontSize: 16, color: colors.text },
});
