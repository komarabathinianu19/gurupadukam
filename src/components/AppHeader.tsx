import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, MIN_TOUCH, radius, spacing } from '@/theme';
import { Logo } from './Logo';

type Props = { city: string | null; onLocation: () => void; onNotifications: () => void; onProfile: () => void; loggedIn: boolean };

export function AppHeader({ city, onLocation, onNotifications, onProfile, loggedIn }: Props) {
  return (
    <View style={styles.row}>
      <Logo size={44} />
      <Pressable
        onPress={onLocation}
        accessibilityRole="button"
        accessibilityLabel={city ? `Location ${city}. Change location` : 'Select your location'}
        style={({ pressed }) => [styles.location, pressed && { opacity: 0.7 }]}
      >
        <Ionicons name="location-outline" size={18} color={colors.deepSaffron} />
        <Text style={styles.locationText} numberOfLines={1}>{city ?? 'Select your location'}</Text>
        <Ionicons name="chevron-down" size={16} color={colors.textSecondary} />
      </Pressable>
      <Pressable onPress={onNotifications} accessibilityRole="button" accessibilityLabel="Notifications" style={styles.iconBtn}>
        <Ionicons name="notifications-outline" size={24} color={colors.text} />
      </Pressable>
      <Pressable onPress={onProfile} accessibilityRole="button" accessibilityLabel={loggedIn ? 'Profile' : 'Log in'} style={styles.iconBtn}>
        <Ionicons name={loggedIn ? 'person-circle' : 'person-circle-outline'} size={28} color={colors.maroon} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.lg, paddingVertical: spacing.sm },
  location: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: MIN_TOUCH - 8, paddingHorizontal: spacing.md, borderRadius: radius.pill, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border },
  locationText: { flex: 1, fontSize: 14, color: colors.text, fontWeight: '600' },
  iconBtn: { width: 44, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' },
});
