import React, {useState} from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {Download, FileText, Share2} from 'lucide-react-native';
import {ScreenContainer} from '../components/ScreenContainer';
import {DashboardHeader} from '../components/DashboardHeader';
import {Card} from '../components/Card';
import {AppButton} from '../components/AppButton';
import {BackButton} from '../components/BackButton';
import {Chips} from '../components/Chips';
import {useAppStore} from '../store/AppStore';
import {colors, typography} from '../theme/theme';
import {
  buildBlocksCsv,
  buildChildSummary,
  buildChoreReport,
  buildChoresCsv,
  buildGoalProgressReport,
  buildPrintableRoutine,
  buildWeekSummary,
  shareBackup,
  shareText,
} from '../services/exportService';

export const ReportsScreen = () => {
  const {data} = useAppStore();
  const [childId, setChildId] = useState(data.children[0]?.id || 'all');
  const childOptions = [{label: 'All', value: 'all'}, ...data.children.map(child => ({label: child.name, value: child.id}))];
  const completedBlocks = data.scheduleBlocks.filter(block => block.status === 'completed').length;
  const activeGoals = data.activityGoals.filter(goal => goal.status === 'active').length;
  const completedChores = data.chores.filter(chore => chore.status === 'completed').length;

  return (
    <ScreenContainer>
      <BackButton />
      <DashboardHeader
        title="Reports"
        subtitle="Local summaries for planning, printing, CSV export, and JSON backup. Nothing is uploaded."
      />

      <View style={styles.metricGrid}>
        <Metric label="Active goals" value={activeGoals} />
        <Metric label="Completed blocks" value={completedBlocks} />
        <Metric label="Completed chores" value={completedChores} />
      </View>

      <Card style={styles.card}>
        <Text style={typography.h3}>Child schedule summary</Text>
        <Chips options={childOptions} value={childId} onChange={setChildId} />
        <AppButton
          title="Share child summary"
          icon={Share2}
          onPress={() => shareText('FamilyFlow child summary', buildChildSummary(data, childId === 'all' ? undefined : childId))}
        />
      </Card>

      <Card style={styles.card}>
        <Text style={typography.h3}>Local reports</Text>
        <ReportButton title="Weekly family plan" onPress={() => shareText('FamilyFlow weekly plan', buildWeekSummary(data))} />
        <ReportButton title="Activity goal progress" onPress={() => shareText('FamilyFlow goal progress', buildGoalProgressReport(data))} />
        <ReportButton title="Chore completion summary" onPress={() => shareText('FamilyFlow chore summary', buildChoreReport(data))} />
        <ReportButton title="Printable weekly routine" onPress={() => shareText('FamilyFlow printable routine', buildPrintableRoutine(data))} />
      </Card>

      <Card style={styles.card}>
        <Text style={typography.h3}>Export and backup</Text>
        <Text style={styles.muted}>
          Exports work offline and include the app name plus generated date. Review shared text before sending it elsewhere.
        </Text>
        <ReportButton title="Local backup export JSON" icon={Download} onPress={() => shareBackup(data)} />
        <ReportButton title="Activity blocks CSV" onPress={() => shareText('FamilyFlow activity blocks CSV', buildBlocksCsv(data))} />
        <ReportButton title="Chores CSV" onPress={() => shareText('FamilyFlow chores CSV', buildChoresCsv(data))} />
      </Card>
    </ScreenContainer>
  );
};

const Metric = ({label, value}) => (
  <Card style={styles.metric}>
    <Text style={styles.metricValue}>{value}</Text>
    <Text style={styles.metricLabel}>{label}</Text>
  </Card>
);

const ReportButton = ({title, onPress, icon = FileText}) => (
  <AppButton title={title} icon={icon} variant="secondary" onPress={onPress} style={styles.reportButton} />
);

const styles = StyleSheet.create({
  metricGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  metric: {
    flex: 1,
    minHeight: 92,
    justifyContent: 'center',
  },
  metricValue: {
    color: colors.primary,
    fontWeight: '900',
    fontSize: 26,
  },
  metricLabel: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '800',
  },
  card: {
    gap: 12,
  },
  muted: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 20,
  },
  reportButton: {
    alignSelf: 'stretch',
  },
});
