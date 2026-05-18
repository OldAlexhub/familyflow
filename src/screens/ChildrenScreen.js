import React, {useMemo, useState} from 'react';
import {Alert, StyleSheet, Text, View} from 'react-native';
import {Archive, Edit, Plus, Trash2, Users} from 'lucide-react-native';
import {ScreenContainer} from '../components/ScreenContainer';
import {DashboardHeader} from '../components/DashboardHeader';
import {Card} from '../components/Card';
import {TextField} from '../components/TextField';
import {AppButton} from '../components/AppButton';
import {BackButton} from '../components/BackButton';
import {ColorSwatches} from '../components/Chips';
import {EmptyState} from '../components/EmptyState';
import {useAppStore} from '../store/AppStore';
import {childColors, colors, typography} from '../theme/theme';
import {createEmptyChild} from '../data/defaults';

export const ChildrenScreen = () => {
  const {data, addChild, updateChild, deleteChild} = useAppStore();
  const [form, setForm] = useState(createEmptyChild());
  const [editingId, setEditingId] = useState(null);

  const relatedCounts = useMemo(() => {
    const counts = {};
    data.children.forEach(child => {
      counts[child.id] =
        data.activityGoals.filter(goal => goal.childId === child.id).length +
        data.scheduleBlocks.filter(block => block.childId === child.id).length +
        data.chores.filter(chore => chore.childId === child.id).length;
    });
    return counts;
  }, [data]);

  const resetForm = () => {
    setForm(createEmptyChild());
    setEditingId(null);
  };

  const save = async () => {
    if (!String(form.name || '').trim()) {
      Alert.alert('Name required', 'Use a name or nickname for this child.');
      return;
    }
    try {
      if (editingId) {
        await updateChild({...form, id: editingId});
      } else {
        await addChild(form);
      }
      resetForm();
    } catch (error) {
      Alert.alert('Could not save child', error.message);
    }
  };

  const startEdit = child => {
    setEditingId(child.id);
    setForm({
      name: child.name,
      ageRange: child.ageRange || '',
      color: child.color,
      notes: child.notes || '',
      archived: child.archived,
    });
  };

  const confirmDelete = child => {
    const related = relatedCounts[child.id] || 0;
    if (related > 0) {
      Alert.alert(
        'Keep schedule history?',
        `${child.name} has ${related} linked items. Archive the child to keep history, delete related items, or cancel.`,
        [
          {text: 'Cancel', style: 'cancel'},
          {text: 'Archive', onPress: () => deleteChild(child.id, 'archive')},
          {text: 'Delete related', style: 'destructive', onPress: () => deleteChild(child.id, 'delete')},
        ],
      );
      return;
    }
    Alert.alert('Delete child?', 'This removes the child profile from local storage.', [
      {text: 'Cancel', style: 'cancel'},
      {text: 'Delete', style: 'destructive', onPress: () => deleteChild(child.id, 'delete')},
    ]);
  };

  return (
    <ScreenContainer>
      <BackButton />
      <DashboardHeader
        title="Children"
        subtitle="Create simple private profiles with nicknames, colors, and parent notes. No child accounts or photos are used."
      />

      <Card style={styles.form}>
        <Text style={typography.h3}>{editingId ? 'Edit child' : 'Add child'}</Text>
        <TextField label="Name or nickname" value={form.name} onChangeText={name => setForm({...form, name})} />
        <TextField
          label="Age range optional"
          value={form.ageRange}
          onChangeText={ageRange => setForm({...form, ageRange})}
          placeholder="Example: 6-8"
        />
        <Text style={styles.label}>Color tag</Text>
        <ColorSwatches colors={childColors} value={form.color} onChange={color => setForm({...form, color})} />
        <TextField
          label="Notes optional"
          value={form.notes}
          onChangeText={notes => setForm({...form, notes})}
          multiline
        />
        <View style={styles.row}>
          <AppButton title={editingId ? 'Save changes' : 'Add child'} icon={Plus} onPress={save} />
          {editingId ? <AppButton title="Cancel" variant="ghost" onPress={resetForm} /> : null}
        </View>
      </Card>

      {data.children.length === 0 ? (
        <EmptyState
          title="No children yet"
          body="Add a nickname and color tag to start planning routines privately on this device."
          icon={Users}
        />
      ) : null}

      {data.children.map(child => (
        <Card key={child.id} style={[styles.childCard, child.archived && styles.archived]}>
          <View style={styles.childTop}>
            <View style={[styles.avatar, {backgroundColor: child.color}]}>
              <Text style={styles.avatarText}>{child.name.slice(0, 1).toUpperCase()}</Text>
            </View>
            <View style={styles.childMain}>
              <Text style={typography.h3}>{child.name}</Text>
              <Text style={styles.meta}>
                {child.ageRange ? `Age range ${child.ageRange}` : 'Age range not set'}
                {child.archived ? ' - Archived' : ''}
              </Text>
              {child.notes ? <Text style={styles.notes}>{child.notes}</Text> : null}
            </View>
          </View>
          <View style={styles.row}>
            <AppButton title="Edit" icon={Edit} variant="secondary" onPress={() => startEdit(child)} />
            {child.archived ? (
              <AppButton title="Restore" icon={Archive} variant="ghost" onPress={() => updateChild({...child, archived: false})} />
            ) : null}
            <AppButton title="Delete" icon={Trash2} variant="ghost" onPress={() => confirmDelete(child)} />
          </View>
        </Card>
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
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  childCard: {
    gap: 14,
  },
  archived: {
    opacity: 0.72,
  },
  childTop: {
    flexDirection: 'row',
    gap: 14,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 22,
  },
  childMain: {
    flex: 1,
    gap: 4,
  },
  meta: {
    color: colors.muted,
    fontSize: 13,
  },
  notes: {
    color: colors.ink,
    fontSize: 14,
    lineHeight: 20,
  },
});
