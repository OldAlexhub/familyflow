export const pad = value => String(value).padStart(2, '0');

export const parseLocalDate = value => {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return new Date(value.getFullYear(), value.getMonth(), value.getDate());
  }
  if (typeof value !== 'string') {
    return null;
  }
  const match = value.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) {
    return null;
  }
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const date = new Date(year, month, day);
  if (date.getFullYear() !== year || date.getMonth() !== month || date.getDate() !== day) {
    return null;
  }
  return date;
};

export const toLocalDateString = value => {
  const date = value instanceof Date ? value : parseLocalDate(value);
  const safe = date && !Number.isNaN(date.getTime()) ? date : new Date();
  return `${safe.getFullYear()}-${pad(safe.getMonth() + 1)}-${pad(safe.getDate())}`;
};

export const addDays = (dateValue, amount) => {
  const date = parseLocalDate(toLocalDateString(dateValue));
  date.setDate(date.getDate() + amount);
  return date;
};

export const compareLocalDates = (a, b) => {
  const first = parseLocalDate(a);
  const second = parseLocalDate(b);
  if (!first || !second) {
    return 0;
  }
  return first.getTime() - second.getTime();
};

export const dayName = dateValue => {
  const date = parseLocalDate(dateValue);
  if (!date) {
    return 'Unknown day';
  }
  return date.toLocaleDateString(undefined, {weekday: 'long'});
};

export const formatDisplayDate = dateValue => {
  const date = parseLocalDate(dateValue);
  if (!date) {
    return 'Invalid date';
  }
  return date.toLocaleDateString(undefined, {month: 'short', day: 'numeric', year: 'numeric'});
};

export const formatShortDate = dateValue => {
  const date = parseLocalDate(dateValue);
  if (!date) {
    return 'Invalid';
  }
  return date.toLocaleDateString(undefined, {weekday: 'short', month: 'short', day: 'numeric'});
};

export const timeToMinutes = value => {
  if (typeof value !== 'string') {
    return null;
  }
  const match = value.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!match) {
    return null;
  }
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) {
    return null;
  }
  return hours * 60 + minutes;
};

export const minutesToTime = minutesValue => {
  const safe = Math.max(0, Math.min(23 * 60 + 59, Math.round(Number(minutesValue) || 0)));
  return `${pad(Math.floor(safe / 60))}:${pad(safe % 60)}`;
};

export const formatTimeRange = (startTime, endTime) => `${startTime} to ${endTime}`;

export const combineDateTime = (dateValue, timeValue) => {
  const date = parseLocalDate(dateValue);
  const minutes = timeToMinutes(timeValue);
  if (!date || minutes === null) {
    return null;
  }
  date.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0);
  return date;
};

export const startOfWeek = (dateValue, weekStartsOn = 1) => {
  const date = parseLocalDate(toLocalDateString(dateValue));
  const day = date.getDay();
  const diff = (day - weekStartsOn + 7) % 7;
  return addDays(date, -diff);
};

export const getWeekDays = (dateValue, weekStartsOn = 1) => {
  const start = startOfWeek(dateValue, weekStartsOn);
  return Array.from({length: 7}, (_, index) => toLocalDateString(addDays(start, index)));
};

export const daysBetweenInclusive = (startValue, endValue) => {
  const start = parseLocalDate(startValue);
  const end = parseLocalDate(endValue);
  if (!start || !end || end.getTime() < start.getTime()) {
    return [];
  }
  const days = [];
  let cursor = start;
  let guard = 0;
  while (cursor.getTime() <= end.getTime() && guard < 370) {
    days.push(toLocalDateString(cursor));
    cursor = addDays(cursor, 1);
    guard += 1;
  }
  return days;
};

export const isBeforeToday = dateValue => compareLocalDates(dateValue, toLocalDateString(new Date())) < 0;

export const sortByDateTime = items =>
  [...items].sort((a, b) => {
    const byDate = compareLocalDates(a.date || a.dueDate, b.date || b.dueDate);
    if (byDate !== 0) {
      return byDate;
    }
    return (timeToMinutes(a.startTime || a.dueTime || '23:59') || 0) -
      (timeToMinutes(b.startTime || b.dueTime || '23:59') || 0);
  });
