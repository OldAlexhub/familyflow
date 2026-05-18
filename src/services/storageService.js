import AsyncStorage from '@react-native-async-storage/async-storage';
import {createDefaultData} from '../data/defaults';

const STORAGE_KEY = 'familyflow.localData.v1';

const ensureArray = value => (Array.isArray(value) ? value.filter(Boolean) : []);

const safeString = (value, fallback = '') => (typeof value === 'string' ? value : fallback);

const normalizeChild = child => {
  const now = new Date().toISOString();
  return {
    id: safeString(child?.id, `child_${Date.now()}`),
    name: safeString(child?.name, 'Child'),
    ageRange: safeString(child?.ageRange),
    color: safeString(child?.color, '#2F6B63'),
    notes: safeString(child?.notes),
    archived: Boolean(child?.archived),
    createdAt: safeString(child?.createdAt, now),
    updatedAt: safeString(child?.updatedAt, now),
  };
};

const normalizeGoal = goal => {
  const now = new Date().toISOString();
  return {
    id: safeString(goal?.id, `goal_${Date.now()}`),
    childId: safeString(goal?.childId),
    title: safeString(goal?.title, 'Activity'),
    category: safeString(goal?.category, 'Custom'),
    totalAmount: Number(goal?.totalAmount) || 0,
    totalUnit: safeString(goal?.totalUnit, 'Minutes'),
    totalMinutesComputed: Number(goal?.totalMinutesComputed) || 0,
    goalPeriod: safeString(goal?.goalPeriod, 'Weekly'),
    startDate: safeString(goal?.startDate),
    dueDate: safeString(goal?.dueDate),
    allowedDays: ensureArray(goal?.allowedDays).map(Number).filter(day => day >= 0 && day <= 6),
    preferredTimeWindow: safeString(goal?.preferredTimeWindow, 'Let app decide'),
    avoidTimeWindow: safeString(goal?.avoidTimeWindow, 'None'),
    preferredBlockMinutes: Number(goal?.preferredBlockMinutes) || 30,
    minBlockMinutes: Number(goal?.minBlockMinutes) || 15,
    maxBlockMinutes: Number(goal?.maxBlockMinutes) || 60,
    difficulty: safeString(goal?.difficulty, 'Medium'),
    priority: safeString(goal?.priority, 'Normal'),
    breakRule: safeString(goal?.breakRule, 'No breaks needed'),
    reminderOffsetMinutes: Number(goal?.reminderOffsetMinutes) || 0,
    alarmStyleReminder: Boolean(goal?.alarmStyleReminder),
    status: safeString(goal?.status, 'active'),
    notes: safeString(goal?.notes),
    createdAt: safeString(goal?.createdAt, now),
    updatedAt: safeString(goal?.updatedAt, now),
  };
};

const normalizeBlock = block => {
  const now = new Date().toISOString();
  return {
    id: safeString(block?.id, `block_${Date.now()}`),
    goalId: safeString(block?.goalId) || undefined,
    choreId: safeString(block?.choreId) || undefined,
    childId: safeString(block?.childId),
    title: safeString(block?.title, 'Planned block'),
    category: safeString(block?.category, 'Custom'),
    date: safeString(block?.date),
    startTime: safeString(block?.startTime),
    endTime: safeString(block?.endTime),
    durationMinutes: Number(block?.durationMinutes) || 0,
    difficulty: safeString(block?.difficulty, 'Medium'),
    priority: safeString(block?.priority, 'Normal'),
    status: safeString(block?.status, 'planned'),
    reminderId: safeString(block?.reminderId) || undefined,
    notes: safeString(block?.notes),
    createdAt: safeString(block?.createdAt, now),
    updatedAt: safeString(block?.updatedAt, now),
  };
};

const normalizeChore = chore => {
  const now = new Date().toISOString();
  return {
    id: safeString(chore?.id, `chore_${Date.now()}`),
    childId: safeString(chore?.childId),
    title: safeString(chore?.title, 'Chore'),
    frequency: safeString(chore?.frequency, 'Weekly'),
    dueDate: safeString(chore?.dueDate),
    dueTime: safeString(chore?.dueTime),
    priority: safeString(chore?.priority, 'Normal'),
    reminderOffsetMinutes: Number(chore?.reminderOffsetMinutes) || 0,
    status: safeString(chore?.status, 'active'),
    completionHistory: ensureArray(chore?.completionHistory),
    notes: safeString(chore?.notes),
    createdAt: safeString(chore?.createdAt, now),
    updatedAt: safeString(chore?.updatedAt, now),
  };
};

const normalizeTemplate = template => {
  const now = new Date().toISOString();
  return {
    id: safeString(template?.id, `template_${Date.now()}`),
    name: safeString(template?.name, 'Family routine'),
    type: safeString(template?.type, 'Custom parent program'),
    childId: safeString(template?.childId) || undefined,
    activeDays: ensureArray(template?.activeDays).map(Number).filter(day => day >= 0 && day <= 6),
    defaultCategories: ensureArray(template?.defaultCategories).map(item => String(item)),
    defaultWakeTime: safeString(template?.defaultWakeTime) || undefined,
    defaultBedTime: safeString(template?.defaultBedTime) || undefined,
    defaultReminderOffsetMinutes: Number(template?.defaultReminderOffsetMinutes) || 0,
    notes: safeString(template?.notes),
    createdAt: safeString(template?.createdAt, now),
    updatedAt: safeString(template?.updatedAt, now),
  };
};

const normalizeReminder = reminder => {
  const now = new Date().toISOString();
  return {
    id: safeString(reminder?.id, `reminder_${Date.now()}`),
    linkedType: safeString(reminder?.linkedType, 'scheduleBlock'),
    linkedId: safeString(reminder?.linkedId),
    title: safeString(reminder?.title, 'FamilyFlow reminder'),
    body: safeString(reminder?.body, 'A planned family routine is coming up.'),
    scheduledDateTime: safeString(reminder?.scheduledDateTime),
    enabled: reminder?.enabled !== false,
    alarmStyle: Boolean(reminder?.alarmStyle),
    createdAt: safeString(reminder?.createdAt, now),
    updatedAt: safeString(reminder?.updatedAt, now),
  };
};

const normalizeSettings = settings => {
  const defaults = createDefaultData().settings;
  return {
    ...defaults,
    ...settings,
    remindersEnabled: Boolean(settings?.remindersEnabled),
    defaultReminderOffsetMinutes: Number(settings?.defaultReminderOffsetMinutes) || 15,
    appLockEnabled: Boolean(settings?.appLockEnabled),
    firstLaunchComplete: Boolean(settings?.firstLaunchComplete),
    themeMode: safeString(settings?.themeMode, 'light'),
    weekStartsOn: Number.isInteger(Number(settings?.weekStartsOn)) ? Number(settings.weekStartsOn) : 1,
    updatedAt: safeString(settings?.updatedAt, defaults.updatedAt),
  };
};

export const validateDataShape = raw => {
  const defaults = createDefaultData();
  if (!raw || typeof raw !== 'object') {
    return defaults;
  }
  return {
    schemaVersion: 1,
    children: ensureArray(raw.children).map(normalizeChild),
    activityGoals: ensureArray(raw.activityGoals).map(normalizeGoal),
    scheduleBlocks: ensureArray(raw.scheduleBlocks).map(normalizeBlock),
    chores: ensureArray(raw.chores).map(normalizeChore),
    programTemplates: ensureArray(raw.programTemplates).map(normalizeTemplate),
    reminders: ensureArray(raw.reminders).map(normalizeReminder),
    settings: normalizeSettings(raw.settings),
  };
};

export const loadAllData = async () => {
  try {
    const stored = await AsyncStorage.getItem(STORAGE_KEY);
    if (!stored) {
      const fresh = createDefaultData();
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
      return {data: fresh, recovered: false};
    }
    return {data: validateDataShape(JSON.parse(stored)), recovered: false};
  } catch (error) {
    const fresh = createDefaultData();
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch (saveError) {
      return {data: fresh, recovered: true, error: saveError};
    }
    return {data: fresh, recovered: true, error};
  }
};

export const saveAllData = async data => {
  const normalized = validateDataShape(data);
  normalized.settings.updatedAt = new Date().toISOString();
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
  return normalized;
};

export const exportBackup = data =>
  JSON.stringify(
    {
      app: 'FamilyFlow',
      developer: 'Old Alex Hub',
      schemaVersion: 1,
      generatedAt: new Date().toISOString(),
      data: validateDataShape(data),
    },
    null,
    2,
  );

export const importBackup = backupText => {
  try {
    const parsed = JSON.parse(backupText);
    const source = parsed?.data || parsed;
    const data = validateDataShape(source);
    return {ok: true, data};
  } catch (error) {
    return {ok: false, error: 'The backup file is not valid JSON.'};
  }
};

export const resetAllData = async () => {
  const fresh = createDefaultData();
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
  return fresh;
};
