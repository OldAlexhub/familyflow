import {NativeModules, Platform} from 'react-native';
import {combineDateTime} from '../logic/dateUtils';

const NativeFamilyFlow = NativeModules.FamilyFlowNative;

const supportsNativeReminders = Platform.OS === 'android' && NativeFamilyFlow;

export const ReminderService = {
  async checkPermission() {
    if (!supportsNativeReminders) {
      return false;
    }
    try {
      return Boolean(await NativeFamilyFlow.checkNotificationPermission());
    } catch (error) {
      return false;
    }
  },

  async requestPermission() {
    if (!supportsNativeReminders) {
      return false;
    }
    try {
      return Boolean(await NativeFamilyFlow.requestNotificationPermission());
    } catch (error) {
      return false;
    }
  },

  async scheduleReminder(reminder) {
    if (!supportsNativeReminders || !reminder?.enabled || !reminder?.scheduledDateTime) {
      return false;
    }
    const timestamp = new Date(reminder.scheduledDateTime).getTime();
    if (!Number.isFinite(timestamp) || timestamp <= Date.now()) {
      return false;
    }
    try {
      return Boolean(
        await NativeFamilyFlow.scheduleReminder(
          reminder.id,
          reminder.title,
          reminder.body,
          timestamp,
          Boolean(reminder.alarmStyle),
        ),
      );
    } catch (error) {
      return false;
    }
  },

  async cancelReminder(id) {
    if (!supportsNativeReminders || !id) {
      return false;
    }
    try {
      return Boolean(await NativeFamilyFlow.cancelReminder(id));
    } catch (error) {
      return false;
    }
  },

  buildReminderForBlock(block, offsetMinutes, alarmStyle) {
    if (!block || !offsetMinutes) {
      return null;
    }
    const scheduled = combineDateTime(block.date, block.startTime);
    if (!scheduled) {
      return null;
    }
    scheduled.setMinutes(scheduled.getMinutes() - Number(offsetMinutes));
    if (scheduled.getTime() <= Date.now()) {
      return null;
    }
    return {
      id: `reminder_${block.id}`,
      linkedType: 'scheduleBlock',
      linkedId: block.id,
      title: `FamilyFlow: ${block.title}`,
      body: `${block.category} is planned for ${block.startTime}.`,
      scheduledDateTime: scheduled.toISOString(),
      enabled: true,
      alarmStyle: Boolean(alarmStyle),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  },

  buildReminderForChore(chore, childName) {
    if (!chore || !chore.reminderOffsetMinutes || !chore.dueTime) {
      return null;
    }
    const scheduled = combineDateTime(chore.dueDate, chore.dueTime);
    if (!scheduled) {
      return null;
    }
    scheduled.setMinutes(scheduled.getMinutes() - Number(chore.reminderOffsetMinutes));
    if (scheduled.getTime() <= Date.now()) {
      return null;
    }
    return {
      id: `reminder_${chore.id}`,
      linkedType: 'chore',
      linkedId: chore.id,
      title: `FamilyFlow: ${chore.title}`,
      body: `${childName || 'A child'} has a chore due at ${chore.dueTime}.`,
      scheduledDateTime: scheduled.toISOString(),
      enabled: true,
      alarmStyle: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  },
};
