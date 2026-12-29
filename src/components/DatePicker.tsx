import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../styles/theme';
import { GlassModal, GlassButton } from './glass';

interface DatePickerProps {
  value: string;
  onChange: (date: string) => void;
  label: string;
  maximumDate?: Date;
}

export default function DatePicker({
  value,
  onChange,
  label,
  maximumDate = new Date(),
}: DatePickerProps) {
  const [visible, setVisible] = useState(false);
  const [selectedYear, setSelectedYear] = useState<number>(
    value ? new Date(value).getFullYear() : new Date().getFullYear()
  );
  const [selectedMonth, setSelectedMonth] = useState<number>(
    value ? new Date(value).getMonth() : new Date().getMonth()
  );
  const [selectedDay, setSelectedDay] = useState<number>(
    value ? new Date(value).getDate() : new Date().getDate()
  );

  const maxYear = maximumDate.getFullYear();
  const minYear = 1900;

  const months = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
  ];

  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const handleConfirm = () => {
    const year = selectedYear;
    const month = String(selectedMonth + 1).padStart(2, '0');
    const day = String(selectedDay).padStart(2, '0');
    onChange(`${year}-${month}-${day}`);
    setVisible(false);
  };

  const handleCancel = () => {
    if (value) {
      const originalDate = new Date(value);
      setSelectedYear(originalDate.getFullYear());
      setSelectedMonth(originalDate.getMonth());
      setSelectedDay(originalDate.getDate());
    }
    setVisible(false);
  };

  const formatDisplayValue = () => {
    if (!value) return label;
    const date = new Date(value);
    return `${date.getDate()} de ${months[date.getMonth()]} de ${date.getFullYear()}`;
  };

  const maxDays = getDaysInMonth(selectedYear, selectedMonth);

  return (
    <>
      <TouchableOpacity
        onPress={() => setVisible(true)}
        style={styles.trigger}
        activeOpacity={0.8}
        accessibilityRole="button"
        accessibilityLabel={formatDisplayValue()}
      >
        <Ionicons name="calendar-outline" size={18} color={theme.colors.textSecondary} />
        <Text style={[styles.triggerText, !value && styles.placeholderText]}>
          {formatDisplayValue()}
        </Text>
      </TouchableOpacity>

      <GlassModal
        visible={visible}
        onClose={handleCancel}
        title="Seleccionar fecha"
        variant="sheet"
      >
        <View style={styles.container}>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Año</Text>
            <View style={styles.pickerRow}>
              <TouchableOpacity
                onPress={() => setSelectedYear(Math.max(selectedYear - 1, minYear))}
                disabled={selectedYear <= minYear}
                style={[styles.arrowBtn, selectedYear <= minYear && styles.arrowDisabled]}
              >
                <Ionicons name="chevron-back" size={20} color={theme.colors.text} />
              </TouchableOpacity>
              <Text style={styles.selectedValue}>{selectedYear}</Text>
              <TouchableOpacity
                onPress={() => setSelectedYear(Math.min(selectedYear + 1, maxYear))}
                disabled={selectedYear >= maxYear}
                style={[styles.arrowBtn, selectedYear >= maxYear && styles.arrowDisabled]}
              >
                <Ionicons name="chevron-forward" size={20} color={theme.colors.text} />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Mes</Text>
            <View style={styles.pickerRow}>
              <TouchableOpacity
                onPress={() => setSelectedMonth(selectedMonth === 0 ? 11 : selectedMonth - 1)}
                style={styles.arrowBtn}
              >
                <Ionicons name="chevron-back" size={20} color={theme.colors.text} />
              </TouchableOpacity>
              <Text style={styles.selectedValue}>{months[selectedMonth]}</Text>
              <TouchableOpacity
                onPress={() => setSelectedMonth(selectedMonth === 11 ? 0 : selectedMonth + 1)}
                style={styles.arrowBtn}
              >
                <Ionicons name="chevron-forward" size={20} color={theme.colors.text} />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Día</Text>
            <View style={styles.pickerRow}>
              <TouchableOpacity
                onPress={() => setSelectedDay(Math.max(selectedDay - 1, 1))}
                disabled={selectedDay <= 1}
                style={[styles.arrowBtn, selectedDay <= 1 && styles.arrowDisabled]}
              >
                <Ionicons name="chevron-back" size={20} color={theme.colors.text} />
              </TouchableOpacity>
              <Text style={styles.selectedValue}>{selectedDay}</Text>
              <TouchableOpacity
                onPress={() => setSelectedDay(Math.min(selectedDay + 1, maxDays))}
                disabled={selectedDay >= maxDays}
                style={[styles.arrowBtn, selectedDay >= maxDays && styles.arrowDisabled]}
              >
                <Ionicons name="chevron-forward" size={20} color={theme.colors.text} />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.previewPill}>
            <Text style={styles.previewText}>
              {selectedDay} de {months[selectedMonth]} de {selectedYear}
            </Text>
          </View>

          <View style={styles.actions}>
            <GlassButton
              title="Cancelar"
              onPress={handleCancel}
              variant="outline"
              style={styles.actionBtn}
            />
            <GlassButton
              title="Confirmar"
              onPress={handleConfirm}
              variant="primary"
              style={styles.actionBtn}
            />
          </View>
        </View>
      </GlassModal>
    </>
  );
}

const styles = StyleSheet.create({
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: theme.glass.surfaceSubtle,
    borderWidth: theme.glass.hairline,
    borderColor: theme.glass.border,
    borderRadius: theme.borderRadius.md,
    paddingHorizontal: 14,
    minHeight: 48,
    marginBottom: theme.spacing.md,
  },
  triggerText: {
    color: theme.colors.text,
    fontSize: 15,
  },
  placeholderText: {
    color: theme.colors.textTertiary,
  },
  container: {
    paddingTop: 4,
  },
  section: {
    marginBottom: 18,
  },
  sectionTitle: {
    color: theme.colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    textAlign: 'center',
    marginBottom: 8,
  },
  pickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  arrowBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: theme.glass.surfaceSubtle,
    borderWidth: theme.glass.hairline,
    borderColor: theme.glass.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrowDisabled: {
    opacity: 0.35,
  },
  selectedValue: {
    color: theme.colors.text,
    fontSize: 18,
    fontWeight: '700',
    minWidth: 130,
    textAlign: 'center',
  },
  previewPill: {
    alignSelf: 'center',
    backgroundColor: theme.glass.surfaceSubtle,
    borderWidth: theme.glass.hairline,
    borderColor: theme.glass.border,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: theme.borderRadius.full,
    marginBottom: 20,
  },
  previewText: {
    color: theme.colors.text,
    fontSize: 13,
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
  },
  actionBtn: {
    flex: 1,
  },
});
