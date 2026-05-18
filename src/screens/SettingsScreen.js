import React, {useState} from 'react';
import {Alert, Modal, Pressable, StyleSheet, Text, View} from 'react-native';
import DeviceInfo from 'react-native-device-info';
import {Bell, Download, FileText, Lock, Shield, Trash2, Upload} from 'lucide-react-native';
import {ScreenContainer} from '../components/ScreenContainer';
import {DashboardHeader} from '../components/DashboardHeader';
import {Card} from '../components/Card';
import {AppButton} from '../components/AppButton';
import {Chips} from '../components/Chips';
import {TextField} from '../components/TextField';
import {useAppStore} from '../store/AppStore';
import {colors, typography} from '../theme/theme';
import {REMINDER_OPTIONS} from '../data/defaults';
import {ReminderService} from '../services/reminderService';
import {AppLockService} from '../services/appLockService';
import {shareBackup, shareText} from '../services/exportService';

const privacyText = `FamilyFlow by Old Alex Hub is a private local-only routine planner. The app does not require an account, does not use a backend, and does not collect, transmit, sell, share, sync, or track family information. Children are represented only by parent-created local profiles. Optional reminders use Android notification permission for local reminders. Optional app lock uses the device screen lock and FamilyFlow does not collect biometric data.`;

export const SettingsScreen = ({navigation}) => {
  const {data, updateSettings, importBackup, clearAllData} = useAppStore();
  const [importOpen, setImportOpen] = useState(false);
  const [importText, setImportText] = useState('');
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const version = DeviceInfo.getVersion();
  const build = DeviceInfo.getBuildNumber();

  const toggleReminders = async () => {
    if (data.settings.remindersEnabled) {
      updateSettings({remindersEnabled: false});
      return;
    }
    const granted = await ReminderService.requestPermission();
    if (!granted) {
      Alert.alert(
        'Notification permission not enabled',
        'FamilyFlow still works without reminders. You can enable notifications in Android settings and try again.',
      );
    }
    updateSettings({remindersEnabled: Boolean(granted)});
  };

  const toggleAppLock = async () => {
    if (data.settings.appLockEnabled) {
      updateSettings({appLockEnabled: false});
      return;
    }
    const available = await AppLockService.canAuthenticate();
    if (!available) {
      Alert.alert('App lock unavailable', 'Set a device screen lock in Android settings to use FamilyFlow app lock.');
      return;
    }
    const authenticated = await AppLockService.authenticate('Confirm your device screen lock to enable FamilyFlow app lock.');
    if (authenticated) {
      updateSettings({appLockEnabled: true});
    }
  };

  const importData = async () => {
    const ok = await importBackup(importText);
    if (ok) {
      setImportText('');
      setImportOpen(false);
      Alert.alert('Import complete', 'The local backup was imported on this device.');
    }
  };

  const reset = () => {
    Alert.alert('Reset all local data?', 'This deletes children, goals, blocks, chores, templates, reminders, and settings from this device.', [
      {text: 'Cancel', style: 'cancel'},
      {text: 'Reset data', style: 'destructive', onPress: clearAllData},
    ]);
  };

  return (
    <ScreenContainer>
      <DashboardHeader
        title="Settings"
        subtitle="Local preferences, optional app lock, reminders, exports, and privacy information."
      />

      <Card style={styles.card}>
        <SectionTitle icon={Shield} title="Family preferences" />
        <Text style={styles.muted}>
          FamilyFlow is a single-device private family planner. There is no account, login, backend, school sync, cloud sync, or tracking.
        </Text>
        <Text style={styles.label}>Week starts on</Text>
        <Chips
          options={[
            {label: 'Sunday', value: 0},
            {label: 'Monday', value: 1},
          ]}
          value={data.settings.weekStartsOn}
          onChange={weekStartsOn => updateSettings({weekStartsOn})}
        />
      </Card>

      <Card style={styles.card}>
        <SectionTitle icon={Bell} title="Reminder preferences" />
        <SettingRow
          title="Local reminders"
          body="Uses Android notifications only on this device."
          active={data.settings.remindersEnabled}
          onPress={toggleReminders}
        />
        <Text style={styles.label}>Default reminder time</Text>
        <Chips
          options={REMINDER_OPTIONS}
          value={data.settings.defaultReminderOffsetMinutes}
          onChange={defaultReminderOffsetMinutes => updateSettings({defaultReminderOffsetMinutes})}
        />
      </Card>

      <Card style={styles.card}>
        <SectionTitle icon={Lock} title="App lock" />
        <SettingRow
          title="Optional device authentication"
          body="Uses your Android screen lock. No biometric data is collected by FamilyFlow."
          active={data.settings.appLockEnabled}
          onPress={toggleAppLock}
        />
      </Card>

      <Card style={styles.card}>
        <SectionTitle icon={Download} title="Export data" />
        <AppButton title="Export all local data as JSON" icon={Download} onPress={() => shareBackup(data)} />
        <AppButton title="Import JSON backup" icon={Upload} variant="secondary" onPress={() => setImportOpen(true)} />
        <AppButton title="Open reports" icon={FileText} variant="ghost" onPress={() => navigation.navigate('Reports')} />
      </Card>

      <Card style={styles.card}>
        <SectionTitle icon={FileText} title="Privacy policy" />
        <Text style={styles.muted}>{privacyText}</Text>
        <AppButton title="Open privacy policy" variant="secondary" onPress={() => setPrivacyOpen(true)} />
        <AppButton title="Share privacy summary" variant="ghost" onPress={() => shareText('FamilyFlow privacy summary', privacyText)} />
      </Card>

      <Card style={styles.card}>
        <SectionTitle icon={Shield} title="About FamilyFlow" />
        <Text style={styles.muted}>Build better family routines, your way.</Text>
        <Text style={styles.muted}>Version {version} ({build})</Text>
        <Text style={styles.muted}>Developer: Old Alex Hub</Text>
      </Card>

      <Card style={styles.card}>
        <SectionTitle icon={Trash2} title="Reset data" />
        <Text style={styles.muted}>Delete all local FamilyFlow data from this device. This cannot be undone.</Text>
        <AppButton title="Reset all data" icon={Trash2} variant="danger" onPress={reset} />
      </Card>

      <ImportModal visible={importOpen} value={importText} onChange={setImportText} onClose={() => setImportOpen(false)} onImport={importData} />
      <PrivacyModal visible={privacyOpen} onClose={() => setPrivacyOpen(false)} />
    </ScreenContainer>
  );
};

const SectionTitle = ({icon: Icon, title}) => (
  <View style={styles.sectionTitle}>
    <Icon size={20} color={colors.primary} />
    <Text style={typography.h3}>{title}</Text>
  </View>
);

const SettingRow = ({title, body, active, onPress}) => (
  <Pressable onPress={onPress} style={styles.settingRow}>
    <View style={styles.settingText}>
      <Text style={styles.settingTitle}>{title}</Text>
      <Text style={styles.muted}>{body}</Text>
    </View>
    <View style={[styles.toggle, active && styles.toggleActive]}>
      <View style={[styles.knob, active && styles.knobActive]} />
    </View>
  </Pressable>
);

const ImportModal = ({visible, value, onChange, onClose, onImport}) => (
  <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
    <View style={styles.modalBackdrop}>
      <Card style={styles.modalCard}>
        <Text style={typography.h3}>Import JSON backup</Text>
        <Text style={styles.muted}>Paste a FamilyFlow JSON backup. The app validates the shape before saving it locally.</Text>
        <TextField label="Backup JSON" value={value} onChangeText={onChange} multiline />
        <View style={styles.modalActions}>
          <AppButton title="Cancel" variant="ghost" onPress={onClose} />
          <AppButton title="Import" icon={Upload} onPress={onImport} />
        </View>
      </Card>
    </View>
  </Modal>
);

const PrivacyModal = ({visible, onClose}) => (
  <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
    <View style={styles.modalBackdrop}>
      <Card style={styles.modalCard}>
        <Text style={typography.h3}>Privacy policy summary</Text>
        <Text style={styles.policy}>{privacyText}</Text>
        <Text style={styles.policy}>
          FamilyFlow is an organization tool and does not provide medical, legal, educational, or professional advice.
        </Text>
        <AppButton title="Close" onPress={onClose} />
      </Card>
    </View>
  </Modal>
);

const styles = StyleSheet.create({
  card: {
    gap: 13,
  },
  sectionTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  muted: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 20,
  },
  label: {
    color: colors.ink,
    fontSize: 13,
    fontWeight: '800',
  },
  settingRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: 12,
    backgroundColor: colors.surfaceWarm,
  },
  settingText: {
    flex: 1,
    gap: 3,
  },
  settingTitle: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: '800',
  },
  toggle: {
    width: 54,
    height: 32,
    borderRadius: 18,
    backgroundColor: colors.subtle,
    padding: 4,
  },
  toggleActive: {
    backgroundColor: colors.primary,
  },
  knob: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
  },
  knobActive: {
    transform: [{translateX: 22}],
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(31,41,51,0.45)',
    justifyContent: 'flex-end',
    padding: 18,
  },
  modalCard: {
    gap: 14,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
  policy: {
    color: colors.ink,
    fontSize: 15,
    lineHeight: 22,
  },
});
