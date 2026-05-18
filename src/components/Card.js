import React from 'react';
import {StyleSheet, View} from 'react-native';
import {colors, shadows} from '../theme/theme';

export const Card = ({children, style}) => <View style={[styles.card, style]}>{children}</View>;

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 8,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
  },
});
