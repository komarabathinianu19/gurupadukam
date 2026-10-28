import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { colors, MIN_TOUCH, radius, shadow, spacing } from '@/theme';

type Props = { value: string; onChangeText: (t: string) => void; placeholder?: string };

export function SearchBar({ value, onChangeText, placeholder = 'Search pujas, ceremonies or purohits' }: Props) {
  return (
    <View style={styles.wrap}>
      <Ionicons name="search" size={20} color={colors.textSecondary} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textSecondary}
        style={styles.input}
        returnKeyType="search"
        autoCorrect={false}
        accessibilityLabel="Search pujas, ceremonies or purohits"
      />
      {value.length > 0 ? (
        <Pressable onPress={() => onChangeText('')} hitSlop={12} accessibilityRole="button" accessibilityLabel="Clear search">
          <Ionicons name="close-circle" size={20} color={colors.textSecondary} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, backgroundColor: colors.white, borderRadius: radius.pill, paddingHorizontal: spacing.lg, minHeight: MIN_TOUCH + 4, borderWidth: 1, borderColor: colors.border, ...shadow },
  input: { flex: 1, fontSize: 15, color: colors.text, paddingVertical: spacing.sm },
});
