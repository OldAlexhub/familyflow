import {Share} from 'react-native';
import {exportBackup} from './storageService';
import {formatDisplayDate, formatShortDate, getWeekDays, toLocalDateString} from '../logic/dateUtils';

const csvEscape = value => `"${String(value ?? '').replace(/"/g, '""')}"`;

const childName = (children, childId) => children.find(child => child.id === childId)?.name || 'Deleted child';

const header = title => `FamilyFlow\n${title}\nGenerated ${new Date().toLocaleString()}\n`;

export const buildTodaySummary = data => {
  const today = toLocalDateString(new Date());
  const blocks = data.scheduleBlocks.filter(block => block.date === today);
  const chores = data.chores.filter(chore => chore.dueDate === today && chore.status === 'active');
  const lines = [header(`Today summary for ${formatDisplayDate(today)}`)];
  if (blocks.length === 0 && chores.length === 0) {
    lines.push('No planned activity blocks or due chores today.');
  }
  blocks.forEach(block => {
    lines.push(
      `${block.startTime} to ${block.endTime}: ${block.title} for ${childName(data.children, block.childId)} (${block.status})`,
    );
  });
  chores.forEach(chore => {
    lines.push(`Chore: ${chore.title} for ${childName(data.children, chore.childId)} (${chore.priority})`);
  });
  return lines.join('\n');
};

export const buildWeekSummary = (data, weekStartDate = new Date()) => {
  const days = getWeekDays(weekStartDate, data.settings.weekStartsOn);
  const lines = [header(`Weekly family plan starting ${formatDisplayDate(days[0])}`)];
  days.forEach(day => {
    lines.push(`\n${formatShortDate(day)}`);
    const blocks = data.scheduleBlocks.filter(block => block.date === day);
    const chores = data.chores.filter(chore => chore.dueDate === day && chore.status === 'active');
    if (blocks.length === 0 && chores.length === 0) {
      lines.push('No planned items.');
    }
    blocks.forEach(block => {
      lines.push(`- ${block.startTime}: ${block.title} for ${childName(data.children, block.childId)}`);
    });
    chores.forEach(chore => {
      lines.push(`- Chore: ${chore.title} for ${childName(data.children, chore.childId)}`);
    });
  });
  return lines.join('\n');
};

export const buildChildSummary = (data, childId) => {
  const child = data.children.find(item => item.id === childId);
  const lines = [header(`Child schedule summary: ${child?.name || 'All children'}`)];
  const blocks = childId ? data.scheduleBlocks.filter(block => block.childId === childId) : data.scheduleBlocks;
  if (blocks.length === 0) {
    lines.push('No schedule blocks are saved yet.');
  }
  blocks.forEach(block => {
    lines.push(`${block.date} ${block.startTime}: ${block.title} (${block.status})`);
  });
  return lines.join('\n');
};

export const buildGoalProgressReport = data => {
  const lines = [header('Activity goal progress')];
  if (data.activityGoals.length === 0) {
    lines.push('No activity goals are saved yet.');
  }
  data.activityGoals.forEach(goal => {
    const blocks = data.scheduleBlocks.filter(block => block.goalId === goal.id);
    const planned = blocks.reduce((sum, block) => sum + block.durationMinutes, 0);
    const completed = blocks
      .filter(block => block.status === 'completed')
      .reduce((sum, block) => sum + block.durationMinutes, 0);
    lines.push(`${goal.title}: ${completed} of ${planned || goal.totalMinutesComputed} minutes completed.`);
  });
  return lines.join('\n');
};

export const buildChoreReport = data => {
  const lines = [header('Chore completion summary')];
  if (data.chores.length === 0) {
    lines.push('No chores are saved yet.');
  }
  data.chores.forEach(chore => {
    lines.push(
      `${chore.title} for ${childName(data.children, chore.childId)}: ${chore.status}, ${chore.completionHistory.length} completions`,
    );
  });
  return lines.join('\n');
};

export const buildPrintableRoutine = data => {
  const lines = [header('Printable weekly routine')];
  data.children.forEach(child => {
    lines.push(`\n${child.name}`);
    const blocks = data.scheduleBlocks.filter(block => block.childId === child.id && block.status !== 'skipped');
    if (blocks.length === 0) {
      lines.push('No routine blocks yet.');
    }
    blocks.forEach(block => lines.push(`${formatShortDate(block.date)} ${block.startTime}: ${block.title}`));
  });
  if (data.children.length === 0) {
    lines.push('No children are saved yet.');
  }
  return lines.join('\n');
};

export const buildBlocksCsv = data => {
  const rows = [
    ['id', 'child', 'title', 'category', 'date', 'startTime', 'endTime', 'durationMinutes', 'status'],
    ...data.scheduleBlocks.map(block => [
      block.id,
      childName(data.children, block.childId),
      block.title,
      block.category,
      block.date,
      block.startTime,
      block.endTime,
      block.durationMinutes,
      block.status,
    ]),
  ];
  return rows.map(row => row.map(csvEscape).join(',')).join('\n');
};

export const buildChoresCsv = data => {
  const rows = [
    ['id', 'child', 'title', 'frequency', 'dueDate', 'dueTime', 'priority', 'status', 'completionCount'],
    ...data.chores.map(chore => [
      chore.id,
      childName(data.children, chore.childId),
      chore.title,
      chore.frequency,
      chore.dueDate,
      chore.dueTime,
      chore.priority,
      chore.status,
      chore.completionHistory.length,
    ]),
  ];
  return rows.map(row => row.map(csvEscape).join(',')).join('\n');
};

export const shareText = async (title, message) => {
  try {
    await Share.share({title, message});
    return true;
  } catch (error) {
    return false;
  }
};

export const shareBackup = data => shareText('FamilyFlow JSON backup', exportBackup(data));
