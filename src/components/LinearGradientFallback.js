import React from 'react';
import {StyleSheet, View} from 'react-native';
import {colors} from '../theme/theme';

export const LinearGradientFallback = ({children, style}) => (
  <View style={[styles.base, style]}>
    <View style={styles.topTone} />
    <View style={styles.bottomTone} />
    <View style={styles.content}>{children}</View>
  </View>
);

const styles = StyleSheet.create({
  base: {
    backgroundColor: colors.surfaceWarm,
  },
  topTone: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.primarySoft,
    opacity: 0.45,
  },
  bottomTone: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '48%',
    backgroundColor: colors.goldSoft,
    opacity: 0.35,
  },
  content: {
    position: 'relative',
  },
});
