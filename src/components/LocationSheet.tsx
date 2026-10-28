import { Ionicons } from '@expo/vector-icons';
import { FlatList, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CITIES } from '@/constants/cities';
import { colors, MIN_TOUCH, radius, spacing, typography } from '@/theme';

type Props = { visible: boolean; selected: string | null; onSelect: (city: string) => void; onClose: () => void };

export function LocationSheet({ visible, selected, onSelect, onClose }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Close location picker" />
      <View style={[styles.sheet, { paddingBottom: insets.bottom + spacing.lg }]}>
        <Text style={typography.title}>Select your location</Text>
        <Text style={[typography.subtitle, { marginBottom: spacing.md }]}>Choose your city to find purohits nearby.</Text>
        <FlatList
          data={CITIES}
          keyExtractor={(c) => c}
          renderItem={({ item }) => (
            <Pressable onPress={() => onSelect(item)} accessibilityRole="button" style={styles.item}>
              <Text style={[styles.itemText, item === selected && { color: colors.deepSaffron, fontWeight: '700' }]}>{item}</Text>
              {item === selected ? <Ionicons name="checkmark" size={20} color={colors.deepSaffron} /> : null}
            </Pressable>
          )}
        />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' },
  sheet: { maxHeight: '65%', backgroundColor: colors.ivory, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg, padding: spacing.xl },
  item: { minHeight: MIN_TOUCH, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  itemText: { fontSize: 16, color: colors.text },
});
