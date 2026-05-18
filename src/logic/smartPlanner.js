import {
  combineDateTime,
  daysBetweenInclusive,
  minutesToTime,
  parseLocalDate,
  timeToMinutes,
} from './dateUtils';

const WINDOWS = {
  Morning: {start: '07:00', end: '11:30'},
  Afternoon: {start: '12:00', end: '17:00'},
  Evening: {start: '17:30', end: '20:30'},
};

const CATEGORY_AFFINITY = {
  Reading: 'Evening',
  Math: 'Morning',
  Faith: 'Morning',
  Chores: 'Afternoon',
  Outdoor: 'Afternoon',
  Sports: 'Afternoon',
  Music: 'Afternoon',
  Art: 'Afternoon',
  Language: 'Morning',
  Writing: 'Morning',
  'Screen Time': 'Evening',
  'Quiet Time': 'Evening',
  'Family Time': 'Evening',
  Custom: 'Afternoon',
};

const DEFAULT_GAP_MINUTES = 15;

export const createId = prefix =>
  `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;

const clampNumber = (value, fallback, min, max) => {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) {
    return fallback;
  }
  return Math.max(min, Math.min(max, parsed));
};

const normalizeAllowedDays = allowedDays =>
  Array.isArray(allowedDays)
    ? allowedDays.map(day => Number(day)).filter(day => Number.isInteger(day) && day >= 0 && day <= 6)
    : [];

export const validateGoalInput = goal => {
  const errors = [];
  if (!goal || typeof goal !== 'object') {
    return ['Goal data is missing.'];
  }
  if (!String(goal.title || '').trim()) {
    errors.push('Activity name is required.');
  }
  if (!goal.childId) {
    errors.push('Choose a child.');
  }
  if (!goal.category) {
    errors.push('Choose a category.');
  }
  const amount = Number(goal.totalAmount);
  if (!Number.isFinite(amount) || amount <= 0) {
    errors.push('Goal amount must be greater than zero.');
  }
  if (!['Minutes', 'Hours', 'Sessions'].includes(goal.totalUnit)) {
    errors.push('Choose a valid goal unit.');
  }
  const start = parseLocalDate(goal.startDate);
  const due = parseLocalDate(goal.dueDate);
  if (!start) {
    errors.push('Start date must use YYYY-MM-DD.');
  }
  if (!due) {
    errors.push('Due date must use YYYY-MM-DD.');
  }
  if (start && due && due.getTime() < start.getTime()) {
    errors.push('Due date must be on or after the start date.');
  }
  if (normalizeAllowedDays(goal.allowedDays).length === 0) {
    errors.push('Choose at least one allowed day.');
  }
  const preferred = Number(goal.preferredBlockMinutes);
  const min = Number(goal.minBlockMinutes);
  const max = Number(goal.maxBlockMinutes);
  if (!Number.isFinite(preferred) || preferred <= 0) {
    errors.push('Preferred block length must be greater than zero.');
  }
  if (!Number.isFinite(min) || min <= 0) {
    errors.push('Minimum block length must be greater than zero.');
  }
  if (!Number.isFinite(max) || max <= 0) {
    errors.push('Maximum block length must be greater than zero.');
  }
  if (Number.isFinite(min) && Number.isFinite(max) && min > max) {
    errors.push('Minimum block length cannot be greater than maximum block length.');
  }
  return errors;
};

export const convertGoalToMinutes = goal => {
  const amount = Number(goal?.totalAmount);
  if (!Number.isFinite(amount) || amount <= 0) {
    return 0;
  }
  if (goal.totalUnit === 'Hours') {
    return Math.round(amount * 60);
  }
  if (goal.totalUnit === 'Sessions') {
    return Math.round(amount * clampNumber(goal.preferredBlockMinutes, 30, 1, 240));
  }
  return Math.round(amount);
};

export const getValidPlanningDays = (startDate, dueDate, allowedDays) => {
  const allowed = new Set(normalizeAllowedDays(allowedDays));
  return daysBetweenInclusive(startDate, dueDate).filter(day => {
    const date = parseLocalDate(day);
    return date && allowed.has(date.getDay());
  });
};

const getWindowRange = (windowName, goal, prefix) => {
  if (windowName === 'Custom time range') {
    const start = goal?.[`${prefix}CustomStart`];
    const end = goal?.[`${prefix}CustomEnd`];
    const startMinutes = timeToMinutes(start);
    const endMinutes = timeToMinutes(end);
    if (startMinutes !== null && endMinutes !== null && endMinutes > startMinutes) {
      return {start, end};
    }
    return null;
  }
  return WINDOWS[windowName] || null;
};

const slotPeriod = startTime => {
  const minutes = timeToMinutes(startTime) || 0;
  if (minutes < 12 * 60) {
    return 'Morning';
  }
  if (minutes < 17 * 60 + 30) {
    return 'Afternoon';
  }
  return 'Evening';
};

const sameDateBlocks = (date, blocks) => blocks.filter(block => block.date === date && block.status !== 'skipped');

const planningGapMinutes = settings => clampNumber(settings?.plannerGapMinutes, DEFAULT_GAP_MINUTES, 0, 60);

export const detectConflicts = (candidateBlock, existingBlocks = [], gapMinutes = 0) => {
  if (!candidateBlock || !candidateBlock.date || !candidateBlock.startTime || !candidateBlock.endTime) {
    return true;
  }
  const start = timeToMinutes(candidateBlock.startTime);
  const end = timeToMinutes(candidateBlock.endTime);
  if (start === null || end === null || end <= start) {
    return true;
  }
  return existingBlocks.some(block => {
    if (!block || block.date !== candidateBlock.date || block.status === 'skipped') {
      return false;
    }
    if (candidateBlock.childId && block.childId && block.childId !== candidateBlock.childId) {
      return false;
    }
    const blockStart = timeToMinutes(block.startTime);
    const blockEnd = timeToMinutes(block.endTime);
    if (blockStart === null || blockEnd === null) {
      return false;
    }
    const gap = Math.max(0, Number(gapMinutes) || 0);
    return start < blockEnd + gap && end > blockStart - gap;
  });
};

export const generateCandidateSlots = (days, preferredWindow, avoidWindow, settings = {}, goal = {}) => {
  const windows =
    preferredWindow && preferredWindow !== 'Let app decide'
      ? [getWindowRange(preferredWindow, goal, 'preferred')].filter(Boolean)
      : [WINDOWS.Morning, WINDOWS.Afternoon, WINDOWS.Evening];
  const avoid = avoidWindow && avoidWindow !== 'None' ? getWindowRange(avoidWindow, goal, 'avoid') : null;
  const slots = [];
  days.forEach(date => {
    windows.forEach(window => {
      const start = timeToMinutes(window.start);
      const end = timeToMinutes(window.end);
      if (start === null || end === null || end <= start) {
        return;
      }
      for (let minute = start; minute <= end - 15; minute += 15) {
        const slot = {date, startTime: minutesToTime(minute), period: slotPeriod(minutesToTime(minute))};
        if (avoid) {
          const avoidStart = timeToMinutes(avoid.start);
          const avoidEnd = timeToMinutes(avoid.end);
          if (avoidStart !== null && avoidEnd !== null && minute >= avoidStart && minute < avoidEnd) {
            continue;
          }
        }
        const bedtime = settings.defaultBedTime || goal.defaultBedTime;
        if (bedtime) {
          const bedtimeMinutes = timeToMinutes(bedtime);
          if (bedtimeMinutes !== null && minute > bedtimeMinutes - 45) {
            continue;
          }
        }
        slots.push(slot);
      }
    });
  });
  return slots;
};

export const scoreCandidateSlot = (slot, goal, existingBlocks = [], child = {}, settings = {}) => {
  if (!slot || !goal) {
    return -9999;
  }
  let score = 50;
  const start = timeToMinutes(slot.startTime) || 0;
  const period = slot.period || slotPeriod(slot.startTime);
  const categoryAffinity = CATEGORY_AFFINITY[goal.category] || 'Afternoon';

  if (period === categoryAffinity) {
    score += 18;
  }
  if (goal.preferredTimeWindow && goal.preferredTimeWindow !== 'Let app decide') {
    score += period === goal.preferredTimeWindow ? 12 : -8;
  }
  if (goal.difficulty === 'Hard') {
    score += period === 'Morning' ? 22 : period === 'Evening' ? -16 : 3;
  }
  if (goal.difficulty === 'Easy' && period === 'Evening') {
    score += 7;
  }
  if (['Outdoor', 'Sports', 'Art', 'Music'].includes(goal.category) && period === 'Afternoon') {
    score += 15;
  }
  if (['Reading', 'Quiet Time', 'Family Time'].includes(goal.category) && period === 'Evening') {
    score += 13;
  }
  if (goal.priority === 'High') {
    score += 8;
  }
  if (goal.priority === 'Low') {
    score -= 4;
  }
  const date = parseLocalDate(slot.date);
  if (date?.getDay() === 5) {
    score -= 5;
  }
  if (start >= 20 * 60 + 30) {
    score -= 22;
  }
  if (String(child.ageRange || '').includes('3-5') && goal.preferredBlockMinutes > 30) {
    score -= 10;
  }
  const hardBlocksToday = sameDateBlocks(slot.date, existingBlocks).filter(block => block.difficulty === 'Hard').length;
  if (goal.difficulty === 'Hard' && hardBlocksToday >= 2) {
    score -= 35;
  }
  existingBlocks.forEach(block => {
    if (block.date !== slot.date || block.childId !== goal.childId || block.status === 'skipped') {
      return;
    }
    const blockStart = timeToMinutes(block.startTime);
    const blockEnd = timeToMinutes(block.endTime);
    if (blockStart === null || blockEnd === null) {
      return;
    }
    const nearestGap = Math.min(Math.abs(start - blockEnd), Math.abs(blockStart - start));
    if (nearestGap < 45) {
      score -= 7;
    }
    if (nearestGap < 30) {
      score -= 12;
    }
    if (goal.difficulty === 'Hard' && block.difficulty === 'Hard') {
      if (Math.abs(start - blockEnd) <= 15 || Math.abs(blockStart - start) <= 15) {
        score -= 28;
      }
    }
  });
  return score;
};

export const splitGoalIntoBlocks = (totalMinutes, preferredBlock, minBlock, maxBlock, validDays) => {
  const total = Math.round(Number(totalMinutes) || 0);
  if (total <= 0) {
    return [];
  }
  const days = Math.max(1, Array.isArray(validDays) ? validDays.length : 1);
  const min = clampNumber(minBlock, 15, 1, 240);
  const max = clampNumber(maxBlock, 60, min, 240);
  const preferred = clampNumber(preferredBlock, 30, min, max);
  const blocks = [];
  let remaining = total;
  let guard = 0;
  while (remaining > 0 && guard < 200) {
    let next = Math.min(preferred, max, remaining);
    if (remaining - next > 0 && remaining - next < min) {
      next = Math.min(max, next + (remaining - next));
    }
    if (next < min && blocks.length > 0 && blocks[blocks.length - 1] + next <= max) {
      blocks[blocks.length - 1] += next;
    } else {
      blocks.push(next);
    }
    remaining -= next;
    guard += 1;
  }
  if (blocks.length < Math.min(3, days) && total >= min * Math.min(3, days)) {
    const targetCount = Math.min(3, days);
    const balanced = Math.floor(total / targetCount);
    const rebuilt = Array.from({length: targetCount}, () => Math.max(min, Math.min(max, balanced)));
    let diff = total - rebuilt.reduce((sum, value) => sum + value, 0);
    let index = 0;
    while (diff !== 0 && index < 100) {
      const target = index % rebuilt.length;
      if (diff > 0 && rebuilt[target] < max) {
        rebuilt[target] += 1;
        diff -= 1;
      } else if (diff < 0 && rebuilt[target] > min) {
        rebuilt[target] -= 1;
        diff += 1;
      }
      index += 1;
    }
    return rebuilt;
  }
  return blocks.filter(value => value > 0);
};

const availableCapacityForGoal = (goal, validDays, existingBlocks, settings) => {
  const max = clampNumber(goal.maxBlockMinutes, 60, 1, 240);
  const gap = planningGapMinutes(settings);
  const slots = generateCandidateSlots(
    validDays,
    goal.preferredTimeWindow,
    goal.avoidTimeWindow,
    settings,
    goal,
  );
  let capacity = 0;
  const used = [];
  slots.forEach(slot => {
    const candidate = {
      date: slot.date,
      startTime: slot.startTime,
      endTime: minutesToTime((timeToMinutes(slot.startTime) || 0) + max),
      childId: goal.childId,
    };
    if (!detectConflicts(candidate, [...existingBlocks, ...used], gap)) {
      capacity += max;
      used.push(candidate);
    }
  });
  return capacity;
};

export const generateWarnings = (goal, generatedBlocks, availableCapacity) => {
  const warnings = [];
  const totalRequired = convertGoalToMinutes(goal);
  const planned = generatedBlocks.reduce((sum, block) => sum + (Number(block.durationMinutes) || 0), 0);
  if (totalRequired > availableCapacity) {
    warnings.push(
      `Only ${availableCapacity} minutes are available before the due date, but the goal needs ${totalRequired} minutes.`,
    );
  }
  if (planned < totalRequired) {
    warnings.push('This goal does not fit inside the selected days.');
  }
  if (generatedBlocks.some(block => block.durationMinutes < Number(goal.preferredBlockMinutes))) {
    warnings.push('Some blocks were shortened to fit your available schedule.');
  }
  if (generatedBlocks.length === 0) {
    warnings.push('No valid time window was found. Try adding more days or extending the due date.');
  }
  return warnings;
};

export const summarizePlan = (goal, generatedBlocks) => {
  const required = convertGoalToMinutes(goal);
  const planned = generatedBlocks.reduce((sum, block) => sum + (Number(block.durationMinutes) || 0), 0);
  const daysUsed = new Set(generatedBlocks.map(block => block.date)).size;
  return {
    totalRequiredMinutes: required,
    plannedMinutes: planned,
    remainingMinutes: Math.max(0, required - planned),
    numberOfBlocks: generatedBlocks.length,
    daysUsed,
  };
};

export const createPlanFromGoal = (goal, children = [], existingBlocks = [], settings = {}) => {
  const errors = validateGoalInput(goal);
  const child = children.find(item => item.id === goal?.childId);
  if (!child) {
    errors.push('Selected child could not be found.');
  }
  if (errors.length > 0) {
    return {ok: false, errors, warnings: [], blocks: [], summary: summarizePlan(goal || {}, [])};
  }

  const validDays = getValidPlanningDays(goal.startDate, goal.dueDate, goal.allowedDays);
  if (validDays.length === 0) {
    return {
      ok: false,
      errors: ['No valid planning days were found.'],
      warnings: ['No valid time window was found. Try adding more days or extending the due date.'],
      blocks: [],
      summary: summarizePlan(goal, []),
    };
  }

  const totalMinutes = convertGoalToMinutes(goal);
  const gap = planningGapMinutes(settings);
  const minBlock = String(child.ageRange || '').includes('3-5')
    ? Math.min(Number(goal.minBlockMinutes) || 15, 15)
    : Number(goal.minBlockMinutes) || 15;
  const maxBlock = String(child.ageRange || '').includes('3-5')
    ? Math.min(Number(goal.maxBlockMinutes) || 30, 30)
    : Number(goal.maxBlockMinutes) || 60;
  const durations = splitGoalIntoBlocks(
    totalMinutes,
    Number(goal.preferredBlockMinutes) || 30,
    minBlock,
    maxBlock,
    validDays,
  );
  const availableCapacity = availableCapacityForGoal(goal, validDays, existingBlocks, settings);
  const placed = [];
  const candidates = generateCandidateSlots(
    validDays,
    goal.preferredTimeWindow,
    goal.avoidTimeWindow,
    settings,
    goal,
  );

  durations.forEach((duration, index) => {
    const ranked = candidates
      .map(slot => {
        const start = timeToMinutes(slot.startTime);
        const candidate = {
          id: createId('previewBlock'),
          goalId: goal.id,
          childId: goal.childId,
          title: goal.title.trim(),
          category: goal.category,
          date: slot.date,
          startTime: slot.startTime,
          endTime: minutesToTime((start || 0) + duration),
          durationMinutes: duration,
          difficulty: goal.difficulty,
          priority: goal.priority,
          status: 'planned',
          reminderId: undefined,
          notes: goal.notes || '',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        const conflicts = detectConflicts(candidate, [...existingBlocks, ...placed], gap);
        const dayLoad = sameDateBlocks(slot.date, [...existingBlocks, ...placed]).length;
        const spreadPenalty = dayLoad * 12;
        const sequenceBonus = validDays.length > 1 ? (index % validDays.length === validDays.indexOf(slot.date) ? 6 : 0) : 0;
        const score =
          scoreCandidateSlot(slot, goal, [...existingBlocks, ...placed], child, settings) -
          spreadPenalty +
          sequenceBonus;
        return {candidate, score: conflicts ? -9999 : score};
      })
      .filter(item => item.score > -9000)
      .sort((a, b) => b.score - a.score);
    if (ranked[0]) {
      placed.push(ranked[0].candidate);
    }
  });

  const warnings = generateWarnings(goal, placed, availableCapacity);
  return {
    ok: placed.length > 0 && placed.reduce((sum, block) => sum + block.durationMinutes, 0) > 0,
    errors: [],
    warnings,
    blocks: placed,
    summary: summarizePlan(goal, placed),
  };
};

export const applyApprovedPlan = generatedBlocks =>
  generatedBlocks
    .filter(block => block && block.childId && block.date && block.startTime && block.endTime)
    .map(block => ({
      ...block,
      id: block.id && !String(block.id).startsWith('preview') ? block.id : createId('block'),
      status: 'planned',
      createdAt: block.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }));

export const reminderDateForBlock = (block, offsetMinutes) => {
  const date = combineDateTime(block.date, block.startTime);
  if (!date || !offsetMinutes) {
    return null;
  }
  date.setMinutes(date.getMinutes() - offsetMinutes);
  if (date.getTime() <= Date.now()) {
    return null;
  }
  return date;
};
