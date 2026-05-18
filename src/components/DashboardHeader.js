import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {LinearGradientFallback} from './LinearGradientFallback';
import {colors, typography} from '../theme/theme';

export const DashboardHeader = ({title, subtitle, right}) => (
  <LinearGradientFallback style={styles.header}>
    <View style={styles.headerText}>
      <Text style={styles.eyebrow}>FamilyFlow</Text>
      <Text style={typography.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
    {right}
  </LinearGradientFallback>
);

const styles = StyleSheet.create({
  header: {
    borderRadius: 8,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  headerText: {
    gap: 7,
  },
  eyebrow: {
    color: colors.primary,
    fontWeight: '900',
    letterSpacing: 0,
    textTransform: 'uppercase',
    fontSize: 12,
  },
  subtitle: {
    ...typography.body,
    color: colors.muted,
  },
});
