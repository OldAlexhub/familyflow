import React from 'react';
import {StyleSheet, View} from 'react-native';
import {colors} from '../theme/theme';

export const ProgressBar = ({value = 0, color = colors.primary}) => {
  const width = `${Math.max(0, Math.min(100, value))}%`;
  return (
    <View style={styles.track}>
      <View style={[styles.fill, {width, backgroundColor: color}]} />
    </View>
  );
};

const styles = StyleSheet.create({
  track: {
    height: 9,
    borderRadius: 8,
    backgroundColor: colors.primarySoft,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 8,
  },
});
