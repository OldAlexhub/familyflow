import React from 'react';
import {Pressable, StyleSheet, Text} from 'react-native';
import {ArrowLeft} from 'lucide-react-native';
import {useNavigation} from '@react-navigation/native';
import {colors} from '../theme/theme';

export const BackButton = ({label = 'Back', onPress}) => {
  const navigation = useNavigation();
  const goBack = () => {
    if (onPress) {
      onPress();
      return;
    }
    if (navigation.canGoBack()) {
      navigation.goBack();
      return;
    }
    navigation.navigate('MainTabs', {screen: 'Today'});
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={goBack}
      style={({pressed}) => [styles.button, pressed && styles.pressed]}>
      <ArrowLeft size={18} color={colors.primary} strokeWidth={2.6} />
      <Text style={styles.text}>{label}</Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    alignSelf: 'flex-start',
    minHeight: 42,
    borderRadius: 8,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  text: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '900',
  },
  pressed: {
    opacity: 0.7,
  },
});
