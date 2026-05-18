import React, {useMemo, useState} from 'react';
import {Modal, Pressable, StyleSheet, Text, View} from 'react-native';
import {CalendarDays, ChevronLeft, ChevronRight, Check} from 'lucide-react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {colors, shadows, typography} from '../theme/theme';
import {formatDisplayDate, parseLocalDate, toLocalDateString} from '../logic/dateUtils';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const sameDay = (a, b) =>
  a &&
  b &&
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

const monthGrid = monthDate => {
  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();
  const first = new Date(year, month, 1);
  const totalDays = new Date(year, month + 1, 0).getDate();
  const cells = [];

  for (let index = 0; index < first.getDay(); index += 1) {
    cells.push(null);
  }
  for (let day = 1; day <= totalDays; day += 1) {
    cells.push(new Date(year, month, day));
  }
  while (cells.length % 7 !== 0) {
    cells.push(null);
  }
  return cells;
};

export const DateField = ({label, value, onChangeText, style}) => {
  const insets = useSafeAreaInsets();
  const parsedValue = parseLocalDate(value);
  const safeValue = parsedValue || new Date();
  const [open, setOpen] = useState(false);
  const [visibleMonth, setVisibleMonth] = useState(new Date(safeValue.getFullYear(), safeValue.getMonth(), 1));
  const cells = useMemo(() => monthGrid(visibleMonth), [visibleMonth]);
  const today = new Date();
  const monthLabel = visibleMonth.toLocaleDateString(undefined, {month: 'long', year: 'numeric'});

  const shiftMonth = amount => {
    setVisibleMonth(current => new Date(current.getFullYear(), current.getMonth() + amount, 1));
  };

  const openPicker = () => {
    const current = parseLocalDate(value) || new Date();
    setVisibleMonth(new Date(current.getFullYear(), current.getMonth(), 1));
    setOpen(true);
  };

  const selectDate = date => {
    const nextValue = toLocalDateString(date);
    onChangeText?.(nextValue);
    setOpen(false);
  };

  return (
    <View style={[styles.wrap, style]}>
      <Text style={styles.label}>{label}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Choose ${label}`}
        onPress={openPicker}
        style={({pressed}) => [styles.input, pressed && styles.pressed]}>
        <View style={styles.inputTextGroup}>
          <Text style={styles.inputValue}>{parsedValue ? formatDisplayDate(value) : 'Choose date'}</Text>
          <Text style={styles.inputHint}>{parsedValue ? value : 'Calendar picker'}</Text>
        </View>
        <CalendarDays size={19} color={colors.primary} strokeWidth={2.4} />
      </Pressable>

      <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
        <View style={styles.modalBackdrop}>
          <Pressable style={styles.backdropPress} onPress={() => setOpen(false)} />
          <View style={[styles.sheet, {paddingBottom: Math.max(insets.bottom, 16) + 14}]}>
            <View style={styles.sheetHeader}>
              <View>
                <Text style={typography.h3}>{label}</Text>
                <Text style={styles.sheetSubtitle}>Select a date from the calendar.</Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Use current date"
                onPress={() => selectDate(safeValue)}
                style={({pressed}) => [styles.doneButton, pressed && styles.pressed]}>
                <Check size={18} color="#FFFFFF" strokeWidth={2.6} />
              </Pressable>
            </View>

            <View style={styles.monthHeader}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Previous month"
                onPress={() => shiftMonth(-1)}
                style={({pressed}) => [styles.monthButton, pressed && styles.pressed]}>
                <ChevronLeft size={22} color={colors.primary} strokeWidth={2.5} />
              </Pressable>
              <Text style={styles.monthLabel}>{monthLabel}</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Next month"
                onPress={() => shiftMonth(1)}
                style={({pressed}) => [styles.monthButton, pressed && styles.pressed]}>
                <ChevronRight size={22} color={colors.primary} strokeWidth={2.5} />
              </Pressable>
            </View>

            <View style={styles.weekRow}>
              {WEEKDAYS.map(day => (
                <Text key={day} style={styles.weekday}>
                  {day}
                </Text>
              ))}
            </View>

            <View style={styles.grid}>
              {cells.map((date, index) => {
                const selected = sameDay(date, parsedValue);
                const isToday = sameDay(date, today);
                return (
                  <Pressable
                    key={date ? toLocalDateString(date) : `empty-${index}`}
                    accessibilityRole={date ? 'button' : undefined}
                    accessibilityLabel={date ? `Select ${formatDisplayDate(toLocalDateString(date))}` : undefined}
                    disabled={!date}
                    onPress={() => date && selectDate(date)}
                    style={({pressed}) => [
                      styles.dayCell,
                      !date && styles.emptyDay,
                      isToday && styles.todayCell,
                      selected && styles.selectedDay,
                      pressed && date && styles.pressed,
                    ]}>
                    <Text style={[styles.dayText, selected && styles.selectedDayText]}>{date ? date.getDate() : ''}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    flexGrow: 1,
    flexShrink: 1,
    minWidth: 138,
    gap: 7,
  },
  label: {
    color: colors.ink,
    fontSize: 13,
    fontWeight: '800',
  },
  input: {
    minHeight: 52,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 9,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  inputTextGroup: {
    flex: 1,
    gap: 2,
  },
  inputValue: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: '800',
  },
  inputHint: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.72,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(31, 41, 51, 0.35)',
    justifyContent: 'flex-end',
  },
  backdropPress: {
    ...StyleSheet.absoluteFillObject,
  },
  sheet: {
    backgroundColor: colors.background,
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    padding: 18,
    gap: 16,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  sheetSubtitle: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 18,
    marginTop: 3,
  },
  doneButton: {
    width: 42,
    height: 42,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    ...shadows.button,
  },
  monthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderRadius: 8,
    padding: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  monthButton: {
    width: 42,
    height: 42,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },
  monthLabel: {
    color: colors.ink,
    fontSize: 17,
    fontWeight: '900',
  },
  weekRow: {
    flexDirection: 'row',
  },
  weekday: {
    width: `${100 / 7}%`,
    textAlign: 'center',
    color: colors.muted,
    fontSize: 12,
    fontWeight: '900',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    backgroundColor: colors.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 6,
  },
  dayCell: {
    width: `${100 / 7}%`,
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  emptyDay: {
    opacity: 0,
  },
  todayCell: {
    borderColor: colors.primarySoft,
    backgroundColor: colors.surfaceWarm,
  },
  selectedDay: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  dayText: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: '800',
  },
  selectedDayText: {
    color: '#FFFFFF',
  },
});
