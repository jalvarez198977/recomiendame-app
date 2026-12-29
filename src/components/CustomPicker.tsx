import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../styles/theme';
import { GlassModal, GlassInput } from './glass';

interface Option {
  label: string;
  value: string;
}

interface Props {
  label: string;
  value: string | null;
  options: Option[];
  onChange: (value: string) => void;
}

export default function CustomPicker({ label, value, options, onChange }: Props) {
  const [visible, setVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const selectedLabel = options.find((opt) => opt.value === value)?.label;

  const filteredOptions = options.filter((option) =>
    option.label.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleOptionPress = (selectedValue: string) => {
    onChange(selectedValue);
    setVisible(false);
    setSearchQuery('');
  };

  const handleClosePicker = () => {
    setVisible(false);
    setSearchQuery('');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <TouchableOpacity
        onPress={() => setVisible(true)}
        style={styles.trigger}
        activeOpacity={0.8}
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${selectedLabel || 'Seleccionar'}`}
      >
        <Text
          style={[styles.triggerText, !selectedLabel && styles.placeholderText]}
          numberOfLines={1}
        >
          {selectedLabel || `Selecciona ${label.toLowerCase()}`}
        </Text>
        <Ionicons name="chevron-down" size={18} color={theme.colors.textSecondary} />
      </TouchableOpacity>

      <GlassModal
        visible={visible}
        onClose={handleClosePicker}
        title={label}
        variant="sheet"
      >
        <GlassInput
          placeholder="Buscar..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          leftIcon="search-outline"
          showClear
          containerStyle={styles.searchBox}
        />

        <FlatList
          data={filteredOptions}
          keyExtractor={(item) => item.value}
          style={styles.list}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => {
            const isSelected = item.value === value;
            return (
              <TouchableOpacity
                onPress={() => handleOptionPress(item.value)}
                style={[styles.optionRow, isSelected && styles.optionRowSelected]}
                activeOpacity={0.75}
              >
                <Text
                  style={[styles.optionText, isSelected && styles.optionTextSelected]}
                >
                  {item.label}
                </Text>
                {isSelected && (
                  <Ionicons name="checkmark" size={18} color={theme.colors.primary} />
                )}
              </TouchableOpacity>
            );
          }}
        />
      </GlassModal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: theme.spacing.md,
  },
  label: {
    marginBottom: 6,
    color: theme.colors.textSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: theme.glass.surfaceSubtle,
    borderWidth: theme.glass.hairline,
    borderColor: theme.glass.border,
    borderRadius: theme.borderRadius.md,
    paddingHorizontal: 14,
    minHeight: 48,
  },
  triggerText: {
    color: theme.colors.text,
    fontSize: 15,
    flex: 1,
    marginRight: 8,
  },
  placeholderText: {
    color: theme.colors.textTertiary,
  },
  searchBox: {
    marginBottom: theme.spacing.sm,
  },
  list: {
    maxHeight: 320,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 13,
    paddingHorizontal: 14,
    borderRadius: theme.borderRadius.sm,
    marginBottom: 4,
  },
  optionRowSelected: {
    backgroundColor: theme.colors.primaryMuted,
  },
  optionText: {
    color: theme.colors.text,
    fontSize: 15,
  },
  optionTextSelected: {
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
