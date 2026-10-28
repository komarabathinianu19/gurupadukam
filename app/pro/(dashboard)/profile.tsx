import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { getCategory } from '@/constants/categories';
import { PrimaryButton } from '@/components/PrimaryButton';
import { useAuth } from '@/context/AuthContext';
import { signOut } from '@/services/auth';
import { colors, radius, spacing, typography } from '@/theme';

export default function ProProfile() {
  const router = useRouter();
  const { purohitProfile: p } = useAuth();
  if (!p) return null;
  const rows: [string, string][] = [
    ['Mobile', p.phone], ['City', p.city], ['Service locations', p.serviceLocations.join(', ')],
    ['Languages', p.languages.join(', ')], ['Experience', `${p.experienceYears} years`],
  ];
  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <Text style={typography.title}>{p.name}</Text>
        <Text style={typography.caption}>Account: {p.accountStatus} · Payment: {p.paymentStatus}</Text>
      </View>
      <View style={styles.card}>
        {rows.map(([k, v]) => (<View key={k}><Text style={typography.caption}>{k}</Text><Text style={typography.body}>{v}</Text></View>))}
      </View>
      <View style={styles.card}>
        <Text style={typography.label}>Services & starting prices</Text>
        {p.serviceIds.map((id) => (<Text key={id} style={typography.body}>• {getCategory(id)?.name ?? id}: ₹{p.pricing[id]?.toLocaleString('en-IN') ?? '—'}</Text>))}
        <Text style={typography.caption}>About: {p.bio}</Text>
      </View>
      <PrimaryButton label="Edit profile, services & pricing" onPress={() => router.push('/pro/edit-profile')} />
      <PrimaryButton label="Settings" variant="outline" onPress={() => router.push('/pro/settings')} />
      <PrimaryButton label="Log out" variant="outline" onPress={() => { signOut().catch(() => undefined); }} />
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.lg },
  card: { backgroundColor: colors.white, borderRadius: radius.md, padding: spacing.lg, gap: spacing.sm, borderWidth: 1, borderColor: colors.border },
});
