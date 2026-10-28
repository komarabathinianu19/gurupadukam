import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { EmptyState } from './StateViews';
import { PrimaryButton } from './PrimaryButton';
import { spacing } from '@/theme';
import type { IconName } from '@/types';

export function LoginRequired({ icon, title, message }: { icon: IconName; title: string; message: string }) {
  const router = useRouter();
  return (
    <View style={styles.wrap}>
      <EmptyState icon={icon} title={title} message={message} />
      <PrimaryButton label="Log in or sign up" onPress={() => router.push('/welcome')} style={{ alignSelf: 'center' }} />
    </View>
  );
}

const styles = StyleSheet.create({ wrap: { flex: 1, justifyContent: 'center', paddingBottom: spacing.xxxl } });
