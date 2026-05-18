import React, {useMemo, useState} from 'react';
import {Alert, StyleSheet, Text, View} from 'react-native';
import {Check, Edit, RefreshCcw, Trash2} from 'lucide-react-native';
import {ScreenContainer} from '../components/ScreenContainer';
import {DashboardHeader} from '../components/DashboardHeader';
import {Card} from '../components/Card';
import {AppButton} from '../components/AppButton';
import {TextField} from '../components/TextField';
import {DateField} from '../components/DateField';
import {BackButton} from '../components/BackButton';
import {useAppStore} from '../store/AppStore';
import {colors, typography} from '../theme/theme';
import {createPlanFromGoal, summarizePlan} from '../logic/smartPlanner';
import {formatShortDate, minutesToTime, timeToMinutes} from '../logic/dateUtils';

const groupByDay = blocks =>
  blocks.reduce((groups, block) => {
    groups[block.date] = groups[block.date] || [];
    groups[block.date].push(block);
    return groups;
  }, {});

export const PlannerPreviewScreen = ({navigation, route}) => {
  const {data, approvePlan} = useAppStore();
  const [goal] = useState(route.params?.goal);
  const [blocks, setBlocks] = useState(route.params?.result?.blocks || []);
  const [warnings, setWarnings] = useState(route.params?.result?.warnings || []);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const summary = useMemo(() => summarizePlan(goal || {}, blocks), [goal, blocks]);
  const grouped = groupByDay(blocks);
  const editing = blocks.find(block => block.id === editingId);

  const updateBlock = (blockId, patch) => {
    setBlocks(current => current.map(block => (block.id === blockId ? {...block, ...patch} : block)));
  };

  const regenerate = () => {
    const result = createPlanFromGoal(goal, data.children, data.scheduleBlocks, data.settings);
    setBlocks(result.blocks);
    setWarnings(result.warnings);
  };

  const approve = async () => {
    if (blocks.length === 0) {
      Alert.alert('No blocks to approve', 'Regenerate the plan or adjust the goal details.');
      return;
    }
    setSaving(true);
    await approvePlan(goal, blocks);
    setSaving(false);
    navigation.navigate('MainTabs', {screen: 'Today'});
  };

  const moveLater = block => {
    const start = timeToMinutes(block.startTime) || 0;
    const end = timeToMinutes(block.endTime) || start + block.durationMinutes;
    updateBlock(block.id, {startTime: minutesToTime(start + 30), endTime: minutesToTime(end + 30)});
  };

  return (
    <ScreenContainer>
      <BackButton />
      <DashboardHeader
        title="Preview Schedule"
        subtitle="Review smart scheduling suggestions before they become active reminders and routine blocks."
      />

      <Card style={styles.summary}>
        <Text style={typography.h3}>{goal?.title || 'Activity goal'}</Text>
        <View style={styles.metrics}>
          <Metric label="Required" value={`${summary.totalRequiredMinutes} min`} />
          <Metric label="Planned" value={`${summary.plannedMinutes} min`} />
          <Metric label="Remaining" value={`${summary.remainingMinutes} min`} />
          <Metric label="Blocks" value={String(summary.numberOfBlocks)} />
          <Metric label="Days used" value={String(summary.daysUsed)} />
        </View>
      </Card>

      {warnings.length > 0 ? (
        <Card style={styles.warningCard}>
          <Text style={typography.h3}>Planning notes</Text>
          {warnings.map(warning => (
            <Text key={warning} style={styles.warningText}>
              {warning}
            </Text>
          ))}
        </Card>
      ) : null}

      {Object.keys(grouped).map(day => (
        <Card key={day} style={styles.dayCard}>
          <Text style={typography.h3}>{formatShortDate(day)}</Text>
          {grouped[day].map(block => (
            <View key={block.id} style={styles.previewBlock}>
              <View style={styles.previewMain}>
                <Text style={styles.blockTitle}>{block.title}</Text>
                <Text style={styles.blockMeta}>
                  {block.startTime} to {block.endTime} - {block.durationMinutes} minutes - {block.difficulty}
                </Text>
              </View>
              <View style={styles.blockActions}>
                <AppButton title="Edit" icon={Edit} variant="ghost" onPress={() => setEditingId(block.id)} />
                <AppButton title="Move" variant="ghost" onPress={() => moveLater(block)} />
                <AppButton
                  title="Delete"
                  icon={Trash2}
                  variant="ghost"
                  onPress={() => setBlocks(current => current.filter(item => item.id !== block.id))}
                />
              </View>
            </View>
          ))}
        </Card>
      ))}

      {editing ? (
        <Card style={styles.editor}>
          <Text style={typography.h3}>Edit block</Text>
          <DateField label="Date" value={editing.date} onChangeText={date => updateBlock(editing.id, {date})} />
          <View style={styles.twoColumns}>
            <TextField
              label="Start time"
              value={editing.startTime}
              onChangeText={startTime => updateBlock(editing.id, {startTime})}
            />
            <TextField label="End time" value={editing.endTime} onChangeText={endTime => updateBlock(editing.id, {endTime})} />
          </View>
          <TextField
            label="Duration minutes"
            value={String(editing.durationMinutes)}
            keyboardType="numeric"
            onChangeText={durationMinutes => updateBlock(editing.id, {durationMinutes: Number(durationMinutes) || 0})}
          />
          <TextField label="Notes" value={editing.notes || ''} onChangeText={notes => updateBlock(editing.id, {notes})} multiline />
          <AppButton title="Done editing" icon={Check} onPress={() => setEditingId(null)} />
        </Card>
      ) : null}

      <View style={styles.footerActions}>
        <AppButton title="Regenerate" icon={RefreshCcw} variant="ghost" onPress={regenerate} />
        <AppButton title="Approve plan" icon={Check} onPress={approve} loading={saving} />
      </View>
    </ScreenContainer>
  );
};

const Metric = ({label, value}) => (
  <View style={styles.metric}>
    <Text style={styles.metricValue}>{value}</Text>
    <Text style={styles.metricLabel}>{label}</Text>
  </View>
);

const styles = StyleSheet.create({
  summary: {
    gap: 14,
  },
  metrics: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  metric: {
    minWidth: 95,
    flexGrow: 1,
    backgroundColor: colors.surfaceWarm,
    borderRadius: 8,
    padding: 12,
  },
  metricValue: {
    color: colors.ink,
    fontWeight: '900',
    fontSize: 18,
  },
  metricLabel: {
    color: colors.muted,
    fontWeight: '700',
    fontSize: 12,
    marginTop: 3,
  },
  warningCard: {
    gap: 8,
    borderColor: colors.goldSoft,
  },
  warningText: {
    color: colors.gold,
    fontSize: 14,
    lineHeight: 20,
  },
  dayCard: {
    gap: 12,
  },
  previewBlock: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 12,
    gap: 10,
  },
  previewMain: {
    gap: 4,
  },
  blockTitle: {
    color: colors.ink,
    fontWeight: '800',
    fontSize: 16,
  },
  blockMeta: {
    color: colors.muted,
    fontSize: 13,
  },
  blockActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  editor: {
    gap: 12,
  },
  twoColumns: {
    flexDirection: 'row',
    gap: 12,
  },
  footerActions: {
    flexDirection: 'row',
    gap: 10,
  },
});
