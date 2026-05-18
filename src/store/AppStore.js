import React, {createContext, useContext, useEffect, useState} from 'react';
import {Alert} from 'react-native';
import {createDefaultData} from '../data/defaults';
import {applyApprovedPlan, convertGoalToMinutes, createId} from '../logic/smartPlanner';
import {loadAllData, resetAllData, saveAllData, importBackup as parseBackup} from '../services/storageService';
import {ReminderService} from '../services/reminderService';
import {toLocalDateString} from '../logic/dateUtils';

const AppStoreContext = createContext(null);

const nowIso = () => new Date().toISOString();

const withTimestamps = item => {
  const now = nowIso();
  return {...item, createdAt: item.createdAt || now, updatedAt: now};
};

const scheduleReminders = async reminders => {
  for (const reminder of reminders) {
    await ReminderService.scheduleReminder(reminder);
  }
};

export const AppProvider = ({children}) => {
  const [data, setData] = useState(createDefaultData());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refresh = async () => {
    setLoading(true);
    const result = await loadAllData();
    setData(result.data);
    setError(result.recovered ? 'Local data was reset because saved data could not be read.' : '');
    setLoading(false);
  };

  useEffect(() => {
    refresh();
  }, []);

  const commit = async nextData => {
    const saved = await saveAllData(nextData);
    setData(saved);
    return saved;
  };

  const updateSettings = async patch => {
    const next = {...data, settings: {...data.settings, ...patch, updatedAt: nowIso()}};
    return commit(next);
  };

  const completeOnboarding = async () => updateSettings({firstLaunchComplete: true});

  const addChild = async child => {
    const saved = withTimestamps({
      id: createId('child'),
      name: String(child.name || '').trim(),
      ageRange: child.ageRange || '',
      color: child.color || '#2F6B63',
      notes: child.notes || '',
      archived: false,
    });
    if (!saved.name) {
      throw new Error('Child name is required.');
    }
    return commit({...data, children: [...data.children, saved]});
  };

  const updateChild = async child => {
    const nextChildren = data.children.map(item =>
      item.id === child.id ? {...item, ...child, name: String(child.name || '').trim(), updatedAt: nowIso()} : item,
    );
    return commit({...data, children: nextChildren});
  };

  const deleteChild = async (childId, mode = 'archive') => {
    const hasRelated =
      data.activityGoals.some(goal => goal.childId === childId) ||
      data.scheduleBlocks.some(block => block.childId === childId) ||
      data.chores.some(chore => chore.childId === childId);
    if (hasRelated && mode === 'cancel') {
      return data;
    }
    if (hasRelated && mode === 'archive') {
      return commit({
        ...data,
        children: data.children.map(child =>
          child.id === childId ? {...child, archived: true, updatedAt: nowIso()} : child,
        ),
      });
    }
    return commit({
      ...data,
      children: data.children.filter(child => child.id !== childId),
      activityGoals: data.activityGoals.filter(goal => goal.childId !== childId),
      scheduleBlocks: data.scheduleBlocks.filter(block => block.childId !== childId),
      chores: data.chores.filter(chore => chore.childId !== childId),
      reminders: data.reminders.filter(reminder => {
        const linkedBlock = data.scheduleBlocks.find(block => block.id === reminder.linkedId);
        const linkedChore = data.chores.find(chore => chore.id === reminder.linkedId);
        return linkedBlock?.childId !== childId && linkedChore?.childId !== childId;
      }),
    });
  };

  const approvePlan = async (goalInput, generatedBlocks) => {
    const goalId = createId('goal');
    const totalMinutesComputed = convertGoalToMinutes(goalInput);
    const goal = withTimestamps({
      ...goalInput,
      id: goalId,
      totalAmount: Number(goalInput.totalAmount),
      totalMinutesComputed,
      status: 'active',
    });
    const blocks = applyApprovedPlan(generatedBlocks).map(block => ({
      ...block,
      id: createId('block'),
      goalId,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    }));
    const reminders = [];
    if (data.settings.remindersEnabled && Number(goal.reminderOffsetMinutes) > 0) {
      blocks.forEach(block => {
        const reminder = ReminderService.buildReminderForBlock(
          block,
          Number(goal.reminderOffsetMinutes),
          Boolean(goal.alarmStyleReminder),
        );
        if (reminder) {
          reminders.push(reminder);
          block.reminderId = reminder.id;
        }
      });
      scheduleReminders(reminders);
    }
    return commit({
      ...data,
      activityGoals: [...data.activityGoals, goal],
      scheduleBlocks: [...data.scheduleBlocks, ...blocks],
      reminders: [...data.reminders, ...reminders],
    });
  };

  const updateBlock = async block => {
    const next = data.scheduleBlocks.map(item =>
      item.id === block.id ? {...item, ...block, updatedAt: nowIso()} : item,
    );
    return commit({...data, scheduleBlocks: next});
  };

  const updateBlockStatus = async (blockId, status) => {
    const nextBlocks = data.scheduleBlocks.map(block =>
      block.id === blockId ? {...block, status, updatedAt: nowIso()} : block,
    );
    return commit({...data, scheduleBlocks: nextBlocks});
  };

  const rescheduleBlock = async (blockId, patch) => {
    const nextBlocks = data.scheduleBlocks.map(block =>
      block.id === blockId ? {...block, ...patch, status: 'planned', updatedAt: nowIso()} : block,
    );
    return commit({...data, scheduleBlocks: nextBlocks});
  };

  const deleteBlock = async blockId => {
    const reminder = data.reminders.find(item => item.linkedId === blockId);
    if (reminder) {
      ReminderService.cancelReminder(reminder.id);
    }
    return commit({
      ...data,
      scheduleBlocks: data.scheduleBlocks.filter(block => block.id !== blockId),
      reminders: data.reminders.filter(item => item.linkedId !== blockId),
    });
  };

  const addChore = async choreInput => {
    const chore = withTimestamps({
      ...choreInput,
      id: createId('chore'),
      title: String(choreInput.title || '').trim(),
      status: 'active',
      completionHistory: [],
    });
    if (!chore.title || !chore.childId) {
      throw new Error('Chore title and child are required.');
    }
    const child = data.children.find(item => item.id === chore.childId);
    const reminder =
      data.settings.remindersEnabled && chore.reminderOffsetMinutes
        ? ReminderService.buildReminderForChore(chore, child?.name)
        : null;
    if (reminder) {
      scheduleReminders([reminder]);
    }
    return commit({
      ...data,
      chores: [...data.chores, chore],
      reminders: reminder ? [...data.reminders, reminder] : data.reminders,
    });
  };

  const updateChore = async chore => {
    return commit({
      ...data,
      chores: data.chores.map(item => (item.id === chore.id ? {...item, ...chore, updatedAt: nowIso()} : item)),
    });
  };

  const completeChore = async choreId => {
    return commit({
      ...data,
      chores: data.chores.map(chore =>
        chore.id === choreId
          ? {
              ...chore,
              status: 'completed',
              completionHistory: [
                ...chore.completionHistory,
                {completedAt: nowIso(), dueDate: chore.dueDate || toLocalDateString(new Date())},
              ],
              updatedAt: nowIso(),
            }
          : chore,
      ),
    });
  };

  const skipChore = async choreId => {
    return commit({
      ...data,
      chores: data.chores.map(chore => (chore.id === choreId ? {...chore, status: 'skipped', updatedAt: nowIso()} : chore)),
    });
  };

  const deleteChore = async choreId => {
    const reminder = data.reminders.find(item => item.linkedId === choreId);
    if (reminder) {
      ReminderService.cancelReminder(reminder.id);
    }
    return commit({
      ...data,
      chores: data.chores.filter(chore => chore.id !== choreId),
      reminders: data.reminders.filter(item => item.linkedId !== choreId),
    });
  };

  const saveTemplate = async template => {
    const saved = withTimestamps({
      ...template,
      id: template.id || createId('template'),
      name: String(template.name || '').trim(),
    });
    if (!saved.name) {
      throw new Error('Program name is required.');
    }
    const exists = data.programTemplates.some(item => item.id === saved.id);
    return commit({
      ...data,
      programTemplates: exists
        ? data.programTemplates.map(item => (item.id === saved.id ? saved : item))
        : [...data.programTemplates, saved],
    });
  };

  const duplicateTemplate = async templateId => {
    const source = data.programTemplates.find(item => item.id === templateId);
    if (!source) {
      return data;
    }
    return saveTemplate({...source, id: undefined, name: `${source.name} copy`});
  };

  const deleteTemplate = async templateId => {
    return commit({...data, programTemplates: data.programTemplates.filter(item => item.id !== templateId)});
  };

  const importBackup = async text => {
    const result = parseBackup(text);
    if (!result.ok) {
      Alert.alert('Import failed', result.error);
      return false;
    }
    await commit(result.data);
    return true;
  };

  const clearAllData = async () => {
    const fresh = await resetAllData();
    setData(fresh);
    return fresh;
  };

  const value = {
    data,
    loading,
    error,
    refresh,
    commit,
    updateSettings,
    completeOnboarding,
    addChild,
    updateChild,
    deleteChild,
    approvePlan,
    updateBlock,
    updateBlockStatus,
    rescheduleBlock,
    deleteBlock,
    addChore,
    updateChore,
    completeChore,
    skipChore,
    deleteChore,
    saveTemplate,
    duplicateTemplate,
    deleteTemplate,
    importBackup,
    clearAllData,
  };

  return <AppStoreContext.Provider value={value}>{children}</AppStoreContext.Provider>;
};

export const useAppStore = () => {
  const context = useContext(AppStoreContext);
  if (!context) {
    throw new Error('useAppStore must be used inside AppProvider.');
  }
  return context;
};
