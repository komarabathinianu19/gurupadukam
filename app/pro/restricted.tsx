import { View } from 'react-native';
import { PrimaryButton } from '@/components/PrimaryButton';
import { EmptyState } from '@/components/StateViews';
import { signOut } from '@/services/auth';
import { spacing } from '@/theme';

export default function Restricted() {
  return (
    <View style={{ flex: 1, justifyContent: 'center', padding: spacing.lg, gap: spacing.md }}>
      <EmptyState icon="shield-lock-outline" title="Account restricted" message="Your purohit account is currently suspended, so your listing and bookings are unavailable. Please contact Gurupadukam support for help." />
      <PrimaryButton label="Log out" variant="outline" onPress={() => { signOut().catch(() => undefined); }} style={{ alignSelf: 'center' }} />
    </View>
  );
}
