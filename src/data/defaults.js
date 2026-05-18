import {childColors} from '../theme/theme';
import {addDays, toLocalDateString} from '../logic/dateUtils';

export const CATEGORY_OPTIONS = [
  'Reading',
  'Math',
  'Faith',
  'Chores',
  'Outdoor',
  'Sports',
  'Music',
  'Art',
  'Language',
  'Writing',
  'Screen Time',
  'Quiet Time',
  'Family Time',
  'Custom',
];

export const DAY_OPTIONS = [
  {label: 'Sun', value: 0},
  {label: 'Mon', value: 1},
  {label: 'Tue', value: 2},
  {label: 'Wed', value: 3},
  {label: 'Thu', value: 4},
  {label: 'Fri', value: 5},
  {label: 'Sat', value: 6},
];

export const TIME_WINDOW_OPTIONS = [
  'Let app decide',
  'Morning',
  'Afternoon',
  'Evening',
  'Custom time range',
];

export const AVOID_WINDOW_OPTIONS = ['None', 'Morning', 'Afternoon', 'Evening', 'Custom time range'];
export const GOAL_UNITS = ['Minutes', 'Hours', 'Sessions'];
export const GOAL_PERIODS = ['Daily', 'Weekly', 'Custom date range'];
export const BLOCK_LENGTHS = [15, 20, 30, 45, 60];
export const DIFFICULTIES = ['Easy', 'Medium', 'Hard'];
export const PRIORITIES = ['Low', 'Normal', 'High'];
export const BREAK_RULES = [
  'No breaks needed',
  'Break after 30 minutes',
  'Break after 45 minutes',
  'Break after 60 minutes',
];
export const REMINDER_OPTIONS = [
  {label: 'None', value: 0},
  {label: '10 minutes before', value: 10},
  {label: '15 minutes before', value: 15},
  {label: '30 minutes before', value: 30},
  {label: '1 hour before', value: 60},
];

export const PROGRAM_TYPES = [
  'School week routine',
  'Weekend routine',
  'Summer routine',
  'Winter break routine',
  'Ramadan routine',
  'Reading plan',
  'Chore plan',
  'Screen time balance',
  'Sports/activity plan',
  'Custom parent program',
];

export const PRESET_TEMPLATES = [
  {
    id: 'preset-reading',
    name: 'Reading plan',
    type: 'Reading plan',
    activeDays: [1, 2, 3, 4, 5],
    defaultCategories: ['Reading', 'Writing'],
    defaultReminderOffsetMinutes: 15,
    notes: 'A steady weekday reading rhythm with shorter evening blocks.',
  },
  {
    id: 'preset-school-week',
    name: 'School week routine',
    type: 'School week routine',
    activeDays: [1, 2, 3, 4, 5],
    defaultCategories: ['Reading', 'Math', 'Chores', 'Quiet Time'],
    defaultWakeTime: '07:00',
    defaultBedTime: '20:30',
    defaultReminderOffsetMinutes: 15,
    notes: 'Balanced learning and home routines for weekdays.',
  },
  {
    id: 'preset-weekend',
    name: 'Weekend routine',
    type: 'Weekend routine',
    activeDays: [0, 6],
    defaultCategories: ['Outdoor', 'Family Time', 'Chores'],
    defaultReminderOffsetMinutes: 30,
    notes: 'Light structure for family time, chores, and outdoor blocks.',
  },
  {
    id: 'preset-ramadan',
    name: 'Ramadan routine',
    type: 'Ramadan routine',
    activeDays: [0, 1, 2, 3, 4, 5, 6],
    defaultCategories: ['Faith', 'Reading', 'Family Time', 'Quiet Time'],
    defaultReminderOffsetMinutes: 15,
    notes: 'A calm routine template for faith, reflection, and family time.',
  },
  {
    id: 'preset-screen-balance',
    name: 'Screen time balance',
    type: 'Screen time balance',
    activeDays: [0, 1, 2, 3, 4, 5, 6],
    defaultCategories: ['Screen Time', 'Outdoor', 'Reading'],
    defaultReminderOffsetMinutes: 10,
    notes: 'Pair screen time routines with offline activities.',
  },
];

export const createDefaultData = () => {
  const now = new Date().toISOString();
  return {
    schemaVersion: 1,
    children: [],
    activityGoals: [],
    scheduleBlocks: [],
    chores: [],
    programTemplates: [],
    reminders: [],
    settings: {
      remindersEnabled: false,
      defaultReminderOffsetMinutes: 15,
      appLockEnabled: false,
      firstLaunchComplete: false,
      themeMode: 'light',
      weekStartsOn: 1,
      createdAt: now,
      updatedAt: now,
    },
  };
};

export const createEmptyChild = () => ({
  name: '',
  ageRange: '',
  color: childColors[0],
  notes: '',
});

export const createDefaultGoal = childId => {
  const today = toLocalDateString(new Date());
  const dueDate = toLocalDateString(addDays(today, 4));
  return {
    childId: childId || '',
    title: '',
    category: 'Reading',
    totalAmount: '3',
    totalUnit: 'Hours',
    totalMinutesComputed: 0,
    goalPeriod: 'Weekly',
    startDate: today,
    dueDate,
    allowedDays: [1, 2, 3, 4, 5],
    preferredTimeWindow: 'Let app decide',
    preferredCustomStart: '09:00',
    preferredCustomEnd: '18:00',
    avoidTimeWindow: 'None',
    avoidCustomStart: '20:30',
    avoidCustomEnd: '22:00',
    preferredBlockMinutes: 30,
    minBlockMinutes: 15,
    maxBlockMinutes: 60,
    difficulty: 'Medium',
    priority: 'Normal',
    breakRule: 'No breaks needed',
    reminderOffsetMinutes: 0,
    alarmStyleReminder: false,
    status: 'draft',
    notes: '',
  };
};

export const createDefaultChore = childId => ({
  childId: childId || '',
  title: '',
  frequency: 'Weekly',
  dueDate: toLocalDateString(new Date()),
  dueTime: '',
  priority: 'Normal',
  reminderOffsetMinutes: 0,
  status: 'active',
  completionHistory: [],
  notes: '',
});
