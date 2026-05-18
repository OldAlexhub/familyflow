import React, {useMemo, useState} from 'react';
import {Alert, StyleSheet, Text, View} from 'react-native';
import {BookOpen, CalendarDays, ClipboardList, Plus, Share2, Users} from 'lucide-react-native';
import {ScreenContainer} from '../components/ScreenContainer';
import {DashboardHeader} from '../components/DashboardHeader';
import {Card} from '../components/Card';
import {AppButton} from '../components/AppButton';
import {Chips} from '../components/Chips';
import {EmptyState} from '../components/EmptyState';
import {ProgressBar} from '../components/ProgressBar';
import {ScheduleBlockCard, ChoreCard} from '../components/ListCards';
import {useAppStore} from '../store/AppStore';
import {colors, typography} from '../theme/theme';
import {formatDisplayDate, isBeforeToday, sortByDateTime, toLocalDateString} from '../logic/dateUtils';
import {buildTodaySummary, shareText} from '../services/exportService';

const childOptions = children => [{label: 'All', value: 'all'}, ...children.map(child => ({label: child.name, value: child.id}))];

export const TodayScreen = ({navigation}) => {
  const {data, error, refresh, updateBlockStatus, completeChore, skipChore, deleteChore} = useAppStore();
  const [childFilter, setChildFilter] = useState('all');
  const today = toLocalDateString(new Date());
  const activeChildren = data.children.filter(child => !child.archived);

  const blocks = useMemo(
    () =>
      sortByDateTime(
        data.scheduleBlocks.filter(
          block => block.date === today && (childFilter === 'all' || block.childId === childFilter),
        ),
      ),
    [data.scheduleBlocks, childFilter, today],
  );

  const dueChores = useMemo(
    () =>
      data.chores.filter(
        chore => chore.dueDate === today && chore.status === 'active' && (childFilter === 'all' || chore.childId === childFilter),
      ),
    [data.chores, childFilter, today],
  );

  const overdue = useMemo(
    () =>
      data.scheduleBlocks.filter(
        block =>
          block.status === 'planned' &&
          isBeforeToday(block.date) &&
          (childFilter === 'all' || block.childId === childFilter),
      ),
    [data.scheduleBlocks, childFilter],
  );

  const completedCount = blocks.filter(block => block.status === 'completed').length;
  const totalCount = blocks.length + dueChores.length;
  const progress = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  const childById = id => data.children.find(child => child.id === id);

  const exportToday = () => shareText('FamilyFlow today summary', buildTodaySummary(data));

  if (error) {
    return (
      <ScreenContainer>
        <EmptyState title="FamilyFlow needs a refresh" body={error} actionTitle="Retry" onAction={refresh} />
      </ScreenContainer>
    );
  }

  if (activeChildren.length === 0) {
    return (
      <ScreenContainer>
        <DashboardHeader
          title="Build better family routines, your way."
          subtitle="Start by adding a child, then create activity goals like reading, chores, outdoor time, or screen time routines."
        />
        <EmptyState
          title="Welcome to FamilyFlow"
          body="Everything stays on this device. No account, no backend, no cloud sync, and no tracking."
          actionTitle="Add child"
          onAction={() => navigation.navigate('Children')}
          icon={Users}
        />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <DashboardHeader
        title="Today Board"
        subtitle={`Today is ${formatDisplayDate(today)}. Keep the family plan clear and parent controlled.`}
      />

      <Chips options={childOptions(activeChildren)} value={childFilter} onChange={setChildFilter} />

      <Card style={styles.summaryCard}>
        <View style={styles.summaryTop}>
          <View>
            <Text style={styles.label}>Family progress</Text>
            <Text style={typography.h2}>{progress}% ready</Text>
          </View>
          <View style={styles.dateChip}>
            <CalendarDays size={18} color={colors.primary} />
            <Text style={styles.dateChipText}>{formatDisplayDate(today)}</Text>
          </View>
        </View>
        <ProgressBar value={progress} />
        <Text style={styles.muted}>
          {blocks.length} planned blocks, {dueChores.length} due chores, {overdue.length} overdue items.
        </Text>
      </Card>

      <View style={styles.quickGrid}>
        <Card style={styles.quickCard}>
          <BookOpen size={24} color={colors.blue} />
          <Text style={styles.quickTitle}>Smart activity goal</Text>
          <AppButton title="Plan" icon={Plus} onPress={() => navigation.navigate('Planner')} variant="secondary" />
        </Card>
        <Card style={styles.quickCard}>
          <ClipboardList size={24} color={colors.gold} />
          <Text style={styles.quickTitle}>Household chore</Text>
          <AppButton title="Add" icon={Plus} onPress={() => navigation.navigate('Chores')} variant="secondary" />
        </Card>
      </View>

      <Card style={styles.sectionHeader}>
        <Text style={typography.h3}>Today by child</Text>
        <AppButton title="Export" icon={Share2} variant="ghost" onPress={exportToday} />
      </Card>

      {blocks.length === 0 && dueChores.length === 0 ? (
        <EmptyState
          title="Your family board is clear."
          body="Create a smart activity plan to fill the week."
          actionTitle="Create smart plan"
          onAction={() => navigation.navigate('Planner')}
        />
      ) : null}

      {blocks.map(block => (
        <ScheduleBlockCard
          key={block.id}
          block={block}
          child={childById(block.childId)}
          onPress={() => navigation.navigate('BlockDetails', {blockId: block.id})}
          onComplete={() => updateBlockStatus(block.id, 'completed')}
          onSkip={() => updateBlockStatus(block.id, 'skipped')}
        />
      ))}

      {dueChores.length > 0 ? <Text style={styles.sectionTitle}>Due chores</Text> : null}
      {dueChores.map(chore => (
        <ChoreCard
          key={chore.id}
          chore={chore}
          child={childById(chore.childId)}
          onComplete={() => completeChore(chore.id)}
          onSkip={() => skipChore(chore.id)}
          onDelete={() =>
            Alert.alert('Delete chore?', 'This removes the chore from local storage.', [
              {text: 'Cancel', style: 'cancel'},
              {text: 'Delete', style: 'destructive', onPress: () => deleteChore(chore.id)},
            ])
          }
          onEdit={() => navigation.navigate('Chores', {editChoreId: chore.id})}
        />
      ))}

      {overdue.length > 0 ? (
        <Card style={styles.overdue}>
          <Text style={typography.h3}>Overdue items</Text>
          {overdue.slice(0, 4).map(block => (
            <Text key={block.id} style={styles.overdueText}>
              {block.title} for {childById(block.childId)?.name || 'Deleted child'} was planned on {block.date}.
            </Text>
          ))}
        </Card>
      ) : null}

      <View style={styles.footerActions}>
        <AppButton title="Children" icon={Users} variant="ghost" onPress={() => navigation.navigate('Children')} />
        <AppButton title="Weekly board" icon={CalendarDays} onPress={() => navigation.navigate('Week')} />
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  summaryCard: {
    gap: 14,
  },
  summaryTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  label: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  muted: {
    color: colors.muted,
    fontSize: 13,
  },
  dateChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.primarySoft,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    maxWidth: 170,
  },
  dateChipText: {
    color: colors.primaryDark,
    fontWeight: '800',
    fontSize: 12,
  },
  quickGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  quickCard: {
    flex: 1,
    gap: 12,
  },
  quickTitle: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: '800',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  sectionTitle: {
    ...typography.h3,
    marginTop: 4,
  },
  overdue: {
    gap: 8,
    borderColor: colors.redSoft,
  },
  overdueText: {
    color: colors.red,
    fontSize: 14,
    lineHeight: 20,
  },
  footerActions: {
    flexDirection: 'row',
    gap: 10,
  },
});
