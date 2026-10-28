import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts, radius, shadow, spacing } from '@/theme';
import { DiyaIllustration } from './DiyaIllustration';
import { PatternBackground } from './PatternBackground';
import { PrimaryButton } from './PrimaryButton';

export function PromoBanner({ onPress }: { onPress: () => void }) {
  return (
    <LinearGradient colors={[colors.maroon, colors.deepSaffron]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.banner}>
      <PatternBackground opacity={0.06} />
      <View style={styles.text}>
        <Text style={styles.title} accessibilityRole="header">Make Every Occasion Sacred</Text>
        <Text style={styles.sub}>Find the right purohit for your family’s traditions.</Text>
        <PrimaryButton label="Explore Purohits" variant="light" onPress={onPress} style={{ alignSelf: 'flex-start', marginTop: spacing.md }} />
      </View>
      <View style={styles.art}><DiyaIllustration size={104} /></View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  banner: { borderRadius: radius.lg, padding: spacing.xl, flexDirection: 'row', alignItems: 'center', overflow: 'hidden', borderWidth: 1, borderColor: colors.gold, ...shadow },
  text: { flex: 1 },
  art: { marginLeft: spacing.sm },
  title: { fontFamily: fonts.heading, fontSize: 24, fontWeight: '700', color: colors.white, lineHeight: 30 },
  sub: { color: colors.ivory, fontSize: 14, lineHeight: 20, marginTop: spacing.sm },
});
