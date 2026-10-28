import { Alert, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import { signOut } from '@/services/auth';
import { colors, spacing, typography } from '@/theme';
import { PrimaryButton } from './PrimaryButton';

export function SettingsPanel() {
  const { firebaseUser } = useAuth();
  const router = useRouter();
  return (
    <View style={{ gap: spacing.lg }}>
      <View style={{ gap: 4 }}>
        <Text style={typography.label}>Signed in as</Text>
        <Text style={typography.body}>{firebaseUser?.phoneNumber}</Text>
        <Text style={typography.caption}>Mobile number verified ✓</Text>
      </View>
      <PrimaryButton
        label="Log out"
        onPress={() => Alert.alert('Log out', 'Do you want to log out?', [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Log out', style: 'destructive', onPress: () => { signOut().then(() => router.replace('/(tabs)')).catch(() => undefined); } },
        ])}
      />
      <Text style={[typography.caption, { color: colors.textSecondary }]}>Gurupadukam · Version 2.0 (Stage 2)</Text>
    </View>
  );
}
