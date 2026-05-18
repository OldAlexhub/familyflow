import React, {useMemo, useState} from 'react';
import {Alert, StyleSheet, Text, View} from 'react-native';
import {Check, Save, Trash2} from 'lucide-react-native';
import {ScreenContainer} from '../components/ScreenContainer';
import {DashboardHeader} from '../components/DashboardHeader';
import {Card} from '../components/Card';
import {AppButton} from '../components/AppButton';
import {TextField} from '../components/TextField';
import {DateField} from '../components/DateField';
import {BackButton} from '../components/BackButton';
import {ChildPill} from '../components/ListCards';
import {useAppStore} from '../store/AppStore';
import {colors, typography} from '../theme/theme';

export const BlockDetailsScreen = ({navigation, route}) => {
  const {data, updateBlock, updateBlockStatus, deleteBlock} = useAppStore();
  const block = data.scheduleBlocks.find(item => item.id === route.params?.blockId);
  const child = useMemo(() => data.children.find(item => item.id === block?.childId), [data.children, block?.childId]);
  const [draft, setDraft] = useState(block || {});

  if (!block) {
    return (
      <ScreenContainer>
        <BackButton />
        <DashboardHeader title="Block details" subtitle="This schedule block could not be found." />
        <Card>
          <Text style={styles.muted}>The block may have been deleted or the local data may have changed.</Text>
        </Card>
      </ScreenContainer>
    );
  }

  const save = async () => {
    await updateBlock(draft);
    navigation.goBack();
  };

  const confirmDelete = () => {
    Alert.alert('Delete schedule block?', 'This removes the block and any linked reminder from local storage.', [
      {text: 'Cancel', style: 'cancel'},
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteBlock(block.id);
          navigation.goBack();
        },
      },
    ]);
  };

  return (
    <ScreenContainer>
      <BackButton />
      <DashboardHeader title="Block details" subtitle="Open, edit, complete, skip, move, or delete a planned routine block." />

      <Card style={styles.card}>
        <Text style={typography.h3}>{block.title}</Text>
        <ChildPill child={child} />
        <Text style={styles.muted}>
          {block.category} - {block.difficulty} - {block.priority} priority - {block.status}
        </Text>
      </Card>

      <Card style={styles.card}>
        <TextField label="Title" value={draft.title} onChangeText={title => setDraft({...draft, title})} />
        <DateField label="Date" value={draft.date} onChangeText={date => setDraft({...draft, date})} />
        <View style={styles.twoColumns}>
          <TextField label="Start time" value={draft.startTime} onChangeText={startTime => setDraft({...draft, startTime})} />
          <TextField label="End time" value={draft.endTime} onChangeText={endTime => setDraft({...draft, endTime})} />
        </View>
        <TextField
          label="Duration minutes"
          value={String(draft.durationMinutes)}
          keyboardType="numeric"
          onChangeText={durationMinutes => setDraft({...draft, durationMinutes: Number(durationMinutes) || 0})}
        />
        <TextField label="Notes" value={draft.notes || ''} onChangeText={notes => setDraft({...draft, notes})} multiline />
        <AppButton title="Save changes" icon={Save} onPress={save} />
      </Card>

      <View style={styles.actions}>
        <AppButton title="Mark complete" icon={Check} onPress={() => updateBlockStatus(block.id, 'completed')} />
        <AppButton title="Skip block" variant="ghost" onPress={() => updateBlockStatus(block.id, 'skipped')} />
        <AppButton title="Delete" icon={Trash2} variant="danger" onPress={confirmDelete} />
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  card: {
    gap: 12,
  },
  muted: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 20,
  },
  twoColumns: {
    flexDirection: 'row',
    gap: 12,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
});
