import React from 'react';
import {ActivityIndicator, Pressable, StyleSheet, Text, View} from 'react-native';
import {colors, shadows} from '../theme/theme';

export const AppButton = ({
  title,
  onPress,
  icon: Icon,
  variant = 'primary',
  disabled = false,
  loading = false,
  style,
}) => {
  const isGhost = variant === 'ghost';
  const isDanger = variant === 'danger';
  const isSecondary = variant === 'secondary';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      disabled={disabled || loading}
      onPress={onPress}
      style={({pressed}) => [
        styles.button,
        isGhost && styles.ghost,
        isSecondary && styles.secondary,
        isDanger && styles.danger,
        (disabled || loading) && styles.disabled,
        pressed && !disabled && styles.pressed,
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={isGhost || isSecondary ? colors.primary : '#FFFFFF'} />
      ) : (
        <View style={styles.content}>
          {Icon ? (
            <Icon
              size={18}
              color={isGhost || isSecondary ? colors.primary : '#FFFFFF'}
              strokeWidth={2.4}
            />
          ) : null}
          <Text
            numberOfLines={1}
            adjustsFontSizeToFit
            style={[
              styles.text,
              (isGhost || isSecondary) && styles.textSecondary,
              isDanger && styles.textDanger,
            ]}>
            {title}
          </Text>
        </View>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    minHeight: 48,
    borderRadius: 8,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    ...shadows.button,
  },
  secondary: {
    backgroundColor: colors.primarySoft,
    shadowOpacity: 0,
    elevation: 0,
  },
  ghost: {
    backgroundColor: 'transparent',
    shadowOpacity: 0,
    elevation: 0,
    borderWidth: 1,
    borderColor: colors.border,
  },
  danger: {
    backgroundColor: colors.red,
  },
  disabled: {
    opacity: 0.52,
  },
  pressed: {
    transform: [{scale: 0.985}],
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  text: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 15,
  },
  textSecondary: {
    color: colors.primary,
  },
  textDanger: {
    color: '#FFFFFF',
  },
});
