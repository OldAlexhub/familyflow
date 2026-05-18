import React from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import {Check, Clock, Trash2} from 'lucide-react-native';
import {categoryColors, colors, typography} from '../theme/theme';
import {formatShortDate, formatTimeRange} from '../logic/dateUtils';
import {Card} from './Card';
import {AppButton} from './AppButton';

export const ChildPill = ({child}) => (
  <View style={styles.childPill}>
    <View style={[styles.dot, {backgroundColor: child?.color || colors.primary}]} />
    <Text style={styles.childText}>{child?.name || 'Deleted child'}</Text>
  </View>
);

export const ScheduleBlockCard = ({block, child, onPress, onComplete, onSkip, onDelete}) => (
  <Pressable onPress={onPress} disabled={!onPress}>
    <Card style={styles.blockCard}>
      <View style={styles.blockTop}>
        <View style={[styles.categoryBar, {backgroundColor: categoryColors[block.category] || colors.primary}]} />
        <View style={styles.blockMain}>
          <Text style={typography.h3}>{block.title}</Text>
          <Text style={styles.meta}>
            {formatShortDate(block.date)} - {formatTimeRange(block.startTime, block.endTime)}
          </Text>
          <ChildPill child={child} />
        </View>
        <View style={[styles.statusBadge, block.status === 'completed' && styles.statusDone]}>
          <Text style={[styles.statusText, block.status === 'completed' && styles.statusDoneText]}>
            {block.status}
          </Text>
        </View>
      </View>
      <View style={styles.actions}>
        <AppButton title="Done" icon={Check} variant="secondary" onPress={onComplete} style={styles.smallButton} />
        <AppButton title="Skip" icon={Clock} variant="ghost" onPress={onSkip} style={styles.smallButton} />
        {onDelete ? <AppButton title="Delete" icon={Trash2} variant="ghost" onPress={onDelete} style={styles.smallButton} /> : null}
      </View>
    </Card>
  </Pressable>
);

export const ChoreCard = ({chore, child, onComplete, onSkip, onDelete, onEdit}) => (
  <Card style={styles.blockCard}>
    <View style={styles.blockTop}>
      <View style={[styles.categoryBar, {backgroundColor: colors.gold}]} />
      <View style={styles.blockMain}>
        <Text style={typography.h3}>{chore.title}</Text>
        <Text style={styles.meta}>
          {chore.frequency} - Due {chore.dueDate || 'not set'} {chore.dueTime ? `at ${chore.dueTime}` : ''}
        </Text>
        <ChildPill child={child} />
      </View>
      <View style={[styles.statusBadge, chore.status === 'completed' && styles.statusDone]}>
        <Text style={[styles.statusText, chore.status === 'completed' && styles.statusDoneText]}>
          {chore.status}
        </Text>
      </View>
    </View>
    <View style={styles.actions}>
      <AppButton title="Done" icon={Check} variant="secondary" onPress={onComplete} style={styles.smallButton} />
      <AppButton title="Edit" variant="ghost" onPress={onEdit} style={styles.smallButton} />
      <AppButton title="Skip" icon={Clock} variant="ghost" onPress={onSkip} style={styles.smallButton} />
      <AppButton title="Delete" icon={Trash2} variant="ghost" onPress={onDelete} style={styles.smallButton} />
    </View>
  </Card>
);

const styles = StyleSheet.create({
  blockCard: {
    gap: 14,
  },
  blockTop: {
    flexDirection: 'row',
    gap: 12,
  },
  categoryBar: {
    width: 6,
    borderRadius: 6,
  },
  blockMain: {
    flex: 1,
    gap: 7,
  },
  meta: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 18,
  },
  childPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    alignSelf: 'flex-start',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: colors.surfaceWarm,
  },
  dot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },
  childText: {
    color: colors.ink,
    fontWeight: '700',
    fontSize: 12,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: colors.blueSoft,
  },
  statusDone: {
    backgroundColor: colors.greenSoft,
  },
  statusText: {
    color: colors.blue,
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'capitalize',
  },
  statusDoneText: {
    color: colors.green,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  smallButton: {
    minHeight: 40,
    flexGrow: 1,
  },
});
