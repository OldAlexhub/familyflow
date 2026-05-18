import React, {useEffect, useMemo, useState} from 'react';
import {Alert, StyleSheet, Text, View} from 'react-native';
import {CalendarRange, Sparkles, Users} from 'lucide-react-native';
import {ScreenContainer} from '../components/ScreenContainer';
import {DashboardHeader} from '../components/DashboardHeader';
import {Card} from '../components/Card';
import {TextField} from '../components/TextField';
import {DateField} from '../components/DateField';
import {Chips} from '../components/Chips';
import {AppButton} from '../components/AppButton';
import {EmptyState} from '../components/EmptyState';
import {useAppStore} from '../store/AppStore';
import {colors, typography} from '../theme/theme';
import {
  AVOID_WINDOW_OPTIONS,
  BLOCK_LENGTHS,
  BREAK_RULES,
  CATEGORY_OPTIONS,
  DAY_OPTIONS,
  DIFFICULTIES,
  GOAL_PERIODS,
  GOAL_UNITS,
  PRIORITIES,
  REMINDER_OPTIONS,
  TIME_WINDOW_OPTIONS,
  createDefaultGoal,
} from '../data/defaults';
import {createPlanFromGoal, validateGoalInput} from '../logic/smartPlanner';

const optionsFromChildren = children => children.map(child => ({label: child.name, value: child.id}));

export const SmartPlannerScreen = ({navigation, route}) => {
  const {data} = useAppStore();
  const activeChildren = data.children.filter(child => !child.archived);
  const [goal, setGoal] = useState(createDefaultGoal(activeChildren[0]?.id));

  useEffect(() => {
    if (!goal.childId && activeChildren[0]?.id) {
      setGoal(current => ({...current, childId: activeChildren[0].id}));
    }
  }, [activeChildren, goal.childId]);

  useEffect(() => {
    const template = route.params?.template;
    if (!template) {
      return;
    }
    setGoal(current => ({
      ...current,
      childId: template.childId || current.childId || activeChildren[0]?.id || '',
      category: template.defaultCategories?.[0] || current.category,
      allowedDays: template.activeDays?.length ? template.activeDays : current.allowedDays,
      reminderOffsetMinutes: template.defaultReminderOffsetMinutes || current.reminderOffsetMinutes,
      notes: template.notes || current.notes,
    }));
  }, [route.params?.template, activeChildren]);

  const selectedChild = useMemo(
    () => data.children.find(child => child.id === goal.childId),
    [data.children, goal.childId],
  );

  const update = patch => setGoal(current => ({...current, ...patch}));

  const generate = () => {
    const errors = validateGoalInput(goal);
    if (errors.length > 0) {
      Alert.alert('Check goal details', errors.join('\n'));
      return;
    }
    const result = createPlanFromGoal(goal, data.children, data.scheduleBlocks, data.settings);
    if (!result.ok && result.errors.length > 0) {
      Alert.alert('Plan could not be created', result.errors.join('\n'));
      return;
    }
    navigation.navigate('PlannerPreview', {goal, result});
  };

  if (activeChildren.length === 0) {
    return (
      <ScreenContainer>
        <DashboardHeader
          title="Smart Planner"
          subtitle="The local planning engine turns parent goals into editable weekly blocks."
        />
        <EmptyState
          title="Add a child first"
          body="Smart scheduling suggestions need a child profile so blocks can be grouped and color coded."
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
        title="Smart Planner"
        subtitle="Enter a goal like 3 hours of reading by Friday. FamilyFlow scores local time slots and shows a plan for approval."
      />

      <Card style={styles.heroCard}>
        <View style={styles.heroIcon}>
          <Sparkles size={28} color={colors.primary} />
        </View>
        <View style={styles.heroText}>
          <Text style={typography.h3}>Local planning engine</Text>
          <Text style={styles.muted}>
            Smart scheduling suggestions are created on this phone. You approve or edit every block before anything is saved.
          </Text>
        </View>
      </Card>

      <Card style={styles.form}>
        <View style={styles.sectionTop}>
          <Text style={typography.h3}>Create Activity Goal</Text>
          <AppButton
            title="Templates"
            icon={CalendarRange}
            variant="ghost"
            onPress={() => navigation.navigate('ProgramTemplates')}
          />
        </View>
        <TextField label="Activity name" value={goal.title} onChangeText={title => update({title})} placeholder="Reading" />

        <Text style={styles.label}>Child</Text>
        <Chips options={optionsFromChildren(activeChildren)} value={goal.childId} onChange={childId => update({childId})} />

        <Text style={styles.label}>Category</Text>
        <Chips options={CATEGORY_OPTIONS} value={goal.category} onChange={category => update({category})} />

        <View style={styles.twoColumns}>
          <TextField
            label="Total goal amount"
            value={String(goal.totalAmount)}
            keyboardType="numeric"
            onChangeText={totalAmount => update({totalAmount})}
          />
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Goal unit</Text>
            <Chips options={GOAL_UNITS} value={goal.totalUnit} onChange={totalUnit => update({totalUnit})} compact />
          </View>
        </View>

        <Text style={styles.label}>Goal period</Text>
        <Chips options={GOAL_PERIODS} value={goal.goalPeriod} onChange={goalPeriod => update({goalPeriod})} />

        <View style={styles.twoColumns}>
          <DateField label="Start date" value={goal.startDate} onChangeText={startDate => update({startDate})} />
          <DateField label="Due date" value={goal.dueDate} onChangeText={dueDate => update({dueDate})} />
        </View>

        <Text style={styles.label}>Allowed days of week</Text>
        <Chips options={DAY_OPTIONS} value={goal.allowedDays} multi onChange={allowedDays => update({allowedDays})} />

        <Text style={styles.label}>Preferred time window</Text>
        <Chips
          options={TIME_WINDOW_OPTIONS}
          value={goal.preferredTimeWindow}
          onChange={preferredTimeWindow => update({preferredTimeWindow})}
        />
        {goal.preferredTimeWindow === 'Custom time range' ? (
          <View style={styles.twoColumns}>
            <TextField
              label="Preferred start"
              value={goal.preferredCustomStart}
              onChangeText={preferredCustomStart => update({preferredCustomStart})}
            />
            <TextField
              label="Preferred end"
              value={goal.preferredCustomEnd}
              onChangeText={preferredCustomEnd => update({preferredCustomEnd})}
            />
          </View>
        ) : null}

        <Text style={styles.label}>Avoid time window</Text>
        <Chips options={AVOID_WINDOW_OPTIONS} value={goal.avoidTimeWindow} onChange={avoidTimeWindow => update({avoidTimeWindow})} />
        {goal.avoidTimeWindow === 'Custom time range' ? (
          <View style={styles.twoColumns}>
            <TextField label="Avoid start" value={goal.avoidCustomStart} onChangeText={avoidCustomStart => update({avoidCustomStart})} />
            <TextField label="Avoid end" value={goal.avoidCustomEnd} onChangeText={avoidCustomEnd => update({avoidCustomEnd})} />
          </View>
        ) : null}

        <Text style={styles.label}>Preferred block length</Text>
        <Chips
          options={BLOCK_LENGTHS.map(value => ({label: `${value} minutes`, value}))}
          value={goal.preferredBlockMinutes}
          onChange={preferredBlockMinutes => update({preferredBlockMinutes})}
        />

        <View style={styles.twoColumns}>
          <TextField
            label="Minimum block length"
            value={String(goal.minBlockMinutes)}
            keyboardType="numeric"
            onChangeText={minBlockMinutes => update({minBlockMinutes})}
          />
          <TextField
            label="Maximum block length"
            value={String(goal.maxBlockMinutes)}
            keyboardType="numeric"
            onChangeText={maxBlockMinutes => update({maxBlockMinutes})}
          />
        </View>

        <Text style={styles.label}>Difficulty</Text>
        <Chips options={DIFFICULTIES} value={goal.difficulty} onChange={difficulty => update({difficulty})} />

        <Text style={styles.label}>Priority</Text>
        <Chips options={PRIORITIES} value={goal.priority} onChange={priority => update({priority})} />

        <Text style={styles.label}>Break rule</Text>
        <Chips options={BREAK_RULES} value={goal.breakRule} onChange={breakRule => update({breakRule})} />

        <Text style={styles.label}>Reminder</Text>
        <Chips
          options={REMINDER_OPTIONS}
          value={goal.reminderOffsetMinutes}
          onChange={reminderOffsetMinutes => update({reminderOffsetMinutes})}
        />

        <Text style={styles.label}>Alarm-style reminder</Text>
        <Chips
          options={[
            {label: 'Off', value: false},
            {label: 'On', value: true},
          ]}
          value={goal.alarmStyleReminder}
          onChange={alarmStyleReminder => update({alarmStyleReminder})}
        />
        <Text style={styles.muted}>Alarm-style reminders are local reminders only. They are not emergency alarms.</Text>

        <TextField label="Parent notes optional" value={goal.notes} onChangeText={notes => update({notes})} multiline />

        <Card style={styles.selectedChild}>
          <Text style={styles.label}>Planning for</Text>
          <Text style={typography.h3}>{selectedChild?.name || 'Child'}</Text>
          <Text style={styles.muted}>The preview can be regenerated, edited, moved, or deleted before approval.</Text>
        </Card>

        <AppButton title="Generate preview schedule" icon={Sparkles} onPress={generate} />
      </Card>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  heroCard: {
    flexDirection: 'row',
    gap: 14,
    alignItems: 'center',
  },
  heroIcon: {
    width: 56,
    height: 56,
    borderRadius: 8,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroText: {
    flex: 1,
    gap: 5,
  },
  muted: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 20,
  },
  form: {
    gap: 14,
  },
  sectionTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  label: {
    color: colors.ink,
    fontSize: 13,
    fontWeight: '800',
  },
  fieldGroup: {
    flex: 1,
    gap: 8,
  },
  twoColumns: {
    flexDirection: 'row',
    gap: 12,
  },
  selectedChild: {
    gap: 6,
    backgroundColor: colors.surfaceWarm,
  },
});
