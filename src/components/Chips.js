import React from 'react';
import {Pressable, ScrollView, StyleSheet, Text, View} from 'react-native';
import {colors} from '../theme/theme';

export const Chips = ({options, value, onChange, multi = false, compact = false}) => {
  const values = multi ? value || [] : [value];
  const toggle = optionValue => {
    if (multi) {
      const exists = values.includes(optionValue);
      onChange(exists ? values.filter(item => item !== optionValue) : [...values, optionValue]);
    } else {
      onChange(optionValue);
    }
  };
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      {options.map(option => {
        const label = typeof option === 'object' ? option.label : option;
        const optionValue = typeof option === 'object' ? option.value : option;
        const active = values.includes(optionValue);
        return (
          <Pressable
            key={`${label}-${optionValue}`}
            onPress={() => toggle(optionValue)}
            style={[styles.chip, compact && styles.compact, active && styles.active]}>
            <Text style={[styles.text, active && styles.textActive]}>{label}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
};

export const ColorSwatches = ({colors: swatches, value, onChange}) => (
  <View style={styles.swatchRow}>
    {swatches.map(color => (
      <Pressable
        key={color}
        accessibilityRole="button"
        accessibilityLabel={`Use color ${color}`}
        onPress={() => onChange(color)}
        style={[styles.swatch, {backgroundColor: color}, value === color && styles.swatchActive]}
      />
    ))}
  </View>
);

const styles = StyleSheet.create({
  row: {
    gap: 8,
    paddingVertical: 2,
  },
  chip: {
    minHeight: 38,
    paddingHorizontal: 13,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    justifyContent: 'center',
  },
  compact: {
    minHeight: 34,
    paddingHorizontal: 11,
  },
  active: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  text: {
    color: colors.ink,
    fontWeight: '700',
    fontSize: 13,
  },
  textActive: {
    color: '#FFFFFF',
  },
  swatchRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  swatch: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  swatchActive: {
    borderColor: colors.ink,
  },
});
