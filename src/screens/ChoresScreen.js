import React, {useEffect, useMemo, useState} from 'react';
import {Alert, StyleSheet, Text, View} from 'react-native';
import {ClipboardList, Plus} from 'lucide-react-native';
import {ScreenContainer} from '../components/ScreenContainer';
import {DashboardHeader} from '../components/DashboardHeader';
import {Card} from '../components/Card';
import {TextField} from '../components/TextField';
import {DateField} from '../components/DateField';
import {Chips} from '../components/Chips';
import {AppButton} from '../components/AppButton';
import {EmptyState} from '../components/EmptyState';
import {ChoreCard} from '../components/ListCards';
import {useAppStore} from '../store/AppStore';
import {colors, typography} from '../theme/theme';
import {PRIORITIES, REMINDER_OPTIONS, createDefaultChore} from '../data/defaults';

const FREQUENCIES = ['Daily', 'Weekly', 'Custom', 'One time'];
const STATUS_FILTERS = ['All', 'Due', 'Completed', 'Skipped'];

export const ChoresScreen = ({navigation, route}) => {
  const {data, addChore, updateChore, completeChore, skipChore, deleteChore} = useAppStore();
  const activeChildren = data.children.filter(child => !child.archived);
  const [form, setForm] = useState(createDefaultChore(activeChildren[0]?.id));
  const [editingId, setEditingId] = useState(null);
  const [childFilter, setChildFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    const editId = route.params?.editChoreId;
    if (editId) {
      const chore = data.chores.find(item => item.id === editId);
      if (chore) {
        setEditingId(chore.id);
        setForm(chore);
      }
    }
  }, [route.params?.editChoreId, data.chores]);

  useEffect(() => {
    if (!form.childId && activeChildren[0]?.id) {
      setForm(current => ({...current, childId: activeChildren[0].id}));
    }
  }, [activeChildren, form.childId]);

  const childOptions = [{label: 'All', value: 'all'}, ...activeChildren.map(child => ({label: child.name, value: child.id}))];
  const formChildOptions = activeChildren.map(child => ({label: child.name, value: child.id}));

  const filtered = useMemo(
    () =>
      data.chores.filter(chore => {
        if (childFilter !== 'all' && chore.childId !== childFilter) {
          return false;
        }
        if (statusFilter === 'All') {
          return true;
        }
        if (statusFilter === 'Due') {
          return chore.status === 'active' || chore.status === 'overdue';
        }
        return chore.status.toLowerCase() === statusFilter.toLowerCase();
      }),
    [data.chores, childFilter, statusFilter],
  );

  const reset = () => {
    setEditingId(null);
    setForm(createDefaultChore(activeChildren[0]?.id));
  };

  const save = async () => {
    if (!String(form.title || '').trim() || !form.childId) {
      Alert.alert('Chore needs details', 'Add a chore title and choose a child.');
      return;
    }
    try {
      if (editingId) {
        await updateChore({...form, id: editingId});
      } else {
        await addChore(form);
      }
      reset();
    } catch (error) {
      Alert.alert('Could not save chore', error.message);
    }
  };

  const childById = id => data.children.find(child => child.id === id);

  if (activeChildren.length === 0) {
    return (
      <ScreenContainer>
        <DashboardHeader title="Chores" subtitle="Keep household routines visible without behavior scoring or surveillance." />
        <EmptyState
          title="Add a child first"
          body="Chores are assigned by the parent to a child profile saved on this device."
          actionTitle="Add child"
          onAction={() => navigation.navigate('Children')}
          icon={ClipboardList}
        />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <DashboardHeader title="Chores" subtitle="Practical household tasks with due dates, optional local reminders, and completion history." />

      <Card style={styles.form}>
        <Text style={typography.h3}>{editingId ? 'Edit chore' : 'Add chore'}</Text>
        <TextField label="Chore title" value={form.title} onChangeText={title => setForm({...form, title})} />
        <Text style={styles.label}>Child</Text>
        <Chips options={formChildOptions} value={form.childId} onChange={childId => setForm({...form, childId})} />
        <Text style={styles.label}>Frequency</Text>
        <Chips options={FREQUENCIES} value={form.frequency} onChange={frequency => setForm({...form, frequency})} />
        <View style={styles.twoColumns}>
          <DateField label="Due date" value={form.dueDate} onChangeText={dueDate => setForm({...form, dueDate})} />
          <TextField label="Due time optional" value={form.dueTime} onChangeText={dueTime => setForm({...form, dueTime})} />
        </View>
        <Text style={styles.label}>Priority</Text>
        <Chips options={PRIORITIES} value={form.priority} onChange={priority => setForm({...form, priority})} />
        <Text style={styles.label}>Reminder</Text>
        <Chips
          options={REMINDER_OPTIONS}
          value={form.reminderOffsetMinutes}
          onChange={reminderOffsetMinutes => setForm({...form, reminderOffsetMinutes})}
        />
        <TextField label="Notes" value={form.notes} onChangeText={notes => setForm({...form, notes})} multiline />
        <View style={styles.actions}>
          <AppButton title={editingId ? 'Save chore' : 'Add chore'} icon={Plus} onPress={save} />
          {editingId ? <AppButton title="Cancel" variant="ghost" onPress={reset} /> : null}
        </View>
      </Card>

      <View style={styles.filters}>
        <Chips options={childOptions} value={childFilter} onChange={setChildFilter} />
        <Chips options={STATUS_FILTERS} value={statusFilter} onChange={setStatusFilter} />
      </View>

      {filtered.length === 0 ? (
        <EmptyState title="Add a chore to keep household routines visible." body="Chores stay local and parent controlled." icon={ClipboardList} />
      ) : null}

      {filtered.map(chore => (
        <ChoreCard
          key={chore.id}
          chore={chore}
          child={childById(chore.childId)}
          onComplete={() => completeChore(chore.id)}
          onSkip={() => skipChore(chore.id)}
          onEdit={() => {
            setEditingId(chore.id);
            setForm(chore);
          }}
          onDelete={() =>
            Alert.alert('Delete chore?', 'This removes the chore from local storage.', [
              {text: 'Cancel', style: 'cancel'},
              {text: 'Delete', style: 'destructive', onPress: () => deleteChore(chore.id)},
            ])
          }
        />
      ))}
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  form: {
    gap: 14,
  },
  label: {
    color: colors.ink,
    fontSize: 13,
    fontWeight: '800',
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
  filters: {
    gap: 8,
  },
});
