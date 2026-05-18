import React from 'react';
import {ScrollView, StyleSheet, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {colors} from '../theme/theme';
import {screenBottomPadding} from '../theme/layout';

export const ScreenContainer = ({children, scroll = true, style, contentStyle}) => {
  const insets = useSafeAreaInsets();
  const bottomPadding = screenBottomPadding(insets);
  if (!scroll) {
    return <View style={[styles.base, {paddingBottom: bottomPadding}, style]}>{children}</View>;
  }
  return (
    <ScrollView
      style={[styles.base, style]}
      contentContainerStyle={[styles.content, {paddingBottom: bottomPadding}, contentStyle]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled">
      {children}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  base: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: 18,
    gap: 14,
  },
});
