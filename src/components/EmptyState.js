import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {Sparkles} from 'lucide-react-native';
import {colors, typography} from '../theme/theme';
import {Card} from './Card';
import {AppButton} from './AppButton';

export const EmptyState = ({title, body, actionTitle, onAction, icon: Icon = Sparkles}) => (
  <Card style={styles.card}>
    <View style={styles.iconWrap}>
      <Icon size={28} color={colors.primary} strokeWidth={2.4} />
    </View>
    <Text style={typography.h3}>{title}</Text>
    <Text style={styles.body}>{body}</Text>
    {actionTitle ? <AppButton title={actionTitle} onPress={onAction} style={styles.button} /> : null}
  </Card>
);

const styles = StyleSheet.create({
  card: {
    alignItems: 'flex-start',
    gap: 12,
  },
  iconWrap: {
    width: 52,
    height: 52,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },
  body: {
    ...typography.body,
    color: colors.muted,
  },
  button: {
    marginTop: 4,
  },
});
