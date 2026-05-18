import React, {useMemo, useState} from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {BarChart3, ChevronLeft, ChevronRight, Plus, Share2} from 'lucide-react-native';
import {ScreenContainer} from '../components/ScreenContainer';
import {DashboardHeader} from '../components/DashboardHeader';
import {Card} from '../components/Card';
import {AppButton} from '../components/AppButton';
import {Chips} from '../components/Chips';
import {EmptyState} from '../components/EmptyState';
import {ChildPill} from '../components/ListCards';
import {useAppStore} from '../store/AppStore';
import {categoryColors, colors, typography} from '../theme/theme';
import {addDays, formatShortDate, getWeekDays, minutesToTime, timeToMinutes, toLocalDateString} from '../logic/dateUtils';
import {buildWeekSummary, shareText} from '../services/exportService';

export const WeekScreen = ({navigation}) => {
  const {data, updateBlockStatus, rescheduleBlock} = useAppStore();
  const [anchorDate, setAnchorDate] = useState(toLocalDateString(new Date()));
  const [childFilter, setChildFilter] = useState('all');
  const activeChildren = data.children.filter(child => !child.archived);
  const weekDays = getWeekDays(anchorDate, data.settings.weekStartsOn);
  const childOptions = [{label: 'All', value: 'all'}, ...activeChildren.map(child => ({label: child.name, value: child.id}))];

  const weekBlocks = useMemo(
    () =>
      data.scheduleBlocks.filter(
        block => weekDays.includes(block.date) && (childFilter === 'all' || block.childId === childFilter),
      ),
    [data.scheduleBlocks, weekDays, childFilter],
  );

  const childById = id => data.children.find(child => child.id === id);

  const moveBlock = block => {
    const start = timeToMinutes(block.startTime) || 0;
    const end = timeToMinutes(block.endTime) || start + block.durationMinutes;
    rescheduleBlock(block.id, {
      startTime: minutesToTime(start + 30),
      endTime: minutesToTime(end + 30),
    });
  };

  return (
    <ScreenContainer>
      <DashboardHeader
        title="Weekly Board"
        subtitle="A clean family week view with completion, overdue, and quick reschedule controls."
      />

      <Card style={styles.weekHeader}>
        <AppButton
          title="Previous"
          icon={ChevronLeft}
          variant="ghost"
          onPress={() => setAnchorDate(toLocalDateString(addDays(weekDays[0], -7)))}
        />
        <View style={styles.weekTitleWrap}>
          <Text style={typography.h3}>{formatShortDate(weekDays[0])}</Text>
          <Text style={styles.muted}>to {formatShortDate(weekDays[6])}</Text>
        </View>
        <AppButton
          title="Next"
          icon={ChevronRight}
          variant="ghost"
          onPress={() => setAnchorDate(toLocalDateString(addDays(weekDays[0], 7)))}
        />
      </Card>

      <Chips options={childOptions} value={childFilter} onChange={setChildFilter} />

      <View style={styles.actions}>
        <AppButton title="Create goal" icon={Plus} onPress={() => navigation.navigate('Planner')} />
        <AppButton title="Reports" icon={BarChart3} variant="secondary" onPress={() => navigation.navigate('Reports')} />
        <AppButton title="Export week" icon={Share2} variant="ghost" onPress={() => shareText('FamilyFlow weekly plan', buildWeekSummary(data, weekDays[0]))} />
      </View>

      {weekBlocks.length === 0 ? (
        <EmptyState
          title="This week is clear"
          body="Create a smart activity goal to fill the week with editable routine blocks."
          actionTitle="Create goal"
          onAction={() => navigation.navigate('Planner')}
        />
      ) : null}

      {weekDays.map(day => {
        const dayBlocks = weekBlocks.filter(block => block.date === day);
        const dayChores = data.chores.filter(
          chore => chore.dueDate === day && (childFilter === 'all' || chore.childId === childFilter),
        );
        return (
          <Card key={day} style={styles.dayCard}>
            <Text style={typography.h3}>{formatShortDate(day)}</Text>
            {dayBlocks.length === 0 && dayChores.length === 0 ? <Text style={styles.muted}>No planned items.</Text> : null}
            {dayBlocks.map(block => (
              <View key={block.id} style={styles.weekBlock}>
                <View style={[styles.colorRail, {backgroundColor: categoryColors[block.category] || colors.primary}]} />
                <View style={styles.weekBlockMain}>
                  <Text style={styles.blockTitle}>{block.title}</Text>
                  <Text style={styles.muted}>
                    {block.startTime} to {block.endTime} - {block.status}
                  </Text>
                  <ChildPill child={childById(block.childId)} />
                </View>
                <View style={styles.blockActions}>
                  <AppButton title="Done" variant="secondary" onPress={() => updateBlockStatus(block.id, 'completed')} />
                  <AppButton title="Move" variant="ghost" onPress={() => moveBlock(block)} />
                </View>
              </View>
            ))}
            {dayChores.map(chore => (
              <View key={chore.id} style={styles.weekBlock}>
                <View style={[styles.colorRail, {backgroundColor: colors.gold}]} />
                <View style={styles.weekBlockMain}>
                  <Text style={styles.blockTitle}>{chore.title}</Text>
                  <Text style={styles.muted}>Chore - {chore.status}</Text>
                  <ChildPill child={childById(chore.childId)} />
                </View>
              </View>
            ))}
          </Card>
        );
      })}
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  weekHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  weekTitleWrap: {
    flex: 1,
    alignItems: 'center',
  },
  muted: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 18,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  dayCard: {
    gap: 12,
  },
  weekBlock: {
    flexDirection: 'row',
    gap: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 12,
  },
  colorRail: {
    width: 5,
    borderRadius: 5,
  },
  weekBlockMain: {
    flex: 1,
    gap: 6,
  },
  blockTitle: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: '800',
  },
  blockActions: {
    gap: 8,
    minWidth: 94,
  },
});
