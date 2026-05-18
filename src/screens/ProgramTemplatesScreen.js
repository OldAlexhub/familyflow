import React, {useState} from 'react';
import {Alert, StyleSheet, Text, View} from 'react-native';
import {Copy, Plus, Trash2} from 'lucide-react-native';
import {ScreenContainer} from '../components/ScreenContainer';
import {DashboardHeader} from '../components/DashboardHeader';
import {Card} from '../components/Card';
import {AppButton} from '../components/AppButton';
import {BackButton} from '../components/BackButton';
import {TextField} from '../components/TextField';
import {Chips} from '../components/Chips';
import {useAppStore} from '../store/AppStore';
import {colors, typography} from '../theme/theme';
import {CATEGORY_OPTIONS, DAY_OPTIONS, PRESET_TEMPLATES, PROGRAM_TYPES} from '../data/defaults';

const blankTemplate = {
  name: '',
  type: 'Custom parent program',
  childId: undefined,
  activeDays: [1, 2, 3, 4, 5],
  defaultCategories: ['Reading'],
  defaultWakeTime: '',
  defaultBedTime: '',
  defaultReminderOffsetMinutes: 15,
  notes: '',
};

export const ProgramTemplatesScreen = ({navigation}) => {
  const {data, saveTemplate, duplicateTemplate, deleteTemplate} = useAppStore();
  const [form, setForm] = useState(blankTemplate);

  const applyTemplate = template => {
    navigation.navigate('MainTabs', {screen: 'Planner', params: {template}});
  };

  const save = async () => {
    try {
      await saveTemplate(form);
      setForm(blankTemplate);
    } catch (error) {
      Alert.alert('Template not saved', error.message);
    }
  };

  const childOptions = [{label: 'No child', value: undefined}, ...data.children.map(child => ({label: child.name, value: child.id}))];

  return (
    <ScreenContainer>
      <BackButton />
      <DashboardHeader
        title="Programs"
        subtitle="Reusable parent templates prefill Smart Planner fields. Version 1 keeps programs simple and editable."
      />

      <Card style={styles.form}>
        <Text style={typography.h3}>Create template</Text>
        <TextField label="Program name" value={form.name} onChangeText={name => setForm({...form, name})} />
        <Text style={styles.label}>Program type</Text>
        <Chips options={PROGRAM_TYPES} value={form.type} onChange={type => setForm({...form, type})} />
        <Text style={styles.label}>Child optional</Text>
        <Chips options={childOptions} value={form.childId} onChange={childId => setForm({...form, childId})} />
        <Text style={styles.label}>Active days</Text>
        <Chips options={DAY_OPTIONS} value={form.activeDays} multi onChange={activeDays => setForm({...form, activeDays})} />
        <Text style={styles.label}>Default categories</Text>
        <Chips
          options={CATEGORY_OPTIONS}
          value={form.defaultCategories}
          multi
          onChange={defaultCategories => setForm({...form, defaultCategories})}
        />
        <View style={styles.twoColumns}>
          <TextField
            label="Wake time optional"
            value={form.defaultWakeTime}
            onChangeText={defaultWakeTime => setForm({...form, defaultWakeTime})}
            placeholder="07:00"
          />
          <TextField
            label="Bedtime optional"
            value={form.defaultBedTime}
            onChangeText={defaultBedTime => setForm({...form, defaultBedTime})}
            placeholder="20:30"
          />
        </View>
        <TextField
          label="Reminder preference minutes"
          keyboardType="numeric"
          value={String(form.defaultReminderOffsetMinutes)}
          onChangeText={value => setForm({...form, defaultReminderOffsetMinutes: Number(value) || 0})}
        />
        <TextField label="Notes" value={form.notes} onChangeText={notes => setForm({...form, notes})} multiline />
        <AppButton title="Save template" icon={Plus} onPress={save} />
      </Card>

      <Text style={styles.sectionTitle}>Starter templates</Text>
      {PRESET_TEMPLATES.map(template => (
        <TemplateCard key={template.id} template={template} onUse={() => applyTemplate(template)} />
      ))}

      <Text style={styles.sectionTitle}>Your templates</Text>
      {data.programTemplates.length === 0 ? (
        <Card>
          <Text style={styles.muted}>No custom templates yet. Save one above to reuse it later.</Text>
        </Card>
      ) : null}
      {data.programTemplates.map(template => (
        <TemplateCard
          key={template.id}
          template={template}
          onUse={() => applyTemplate(template)}
          onDuplicate={() => duplicateTemplate(template.id)}
          onDelete={() =>
            Alert.alert('Delete template?', 'This removes the reusable template only.', [
              {text: 'Cancel', style: 'cancel'},
              {text: 'Delete', style: 'destructive', onPress: () => deleteTemplate(template.id)},
            ])
          }
        />
      ))}
    </ScreenContainer>
  );
};

const TemplateCard = ({template, onUse, onDuplicate, onDelete}) => (
  <Card style={styles.template}>
    <View style={styles.templateTop}>
      <View style={styles.templateMain}>
        <Text style={typography.h3}>{template.name}</Text>
        <Text style={styles.muted}>{template.type}</Text>
        <Text style={styles.notes}>{template.notes || 'Prefills planner categories, active days, and reminders.'}</Text>
      </View>
    </View>
    <View style={styles.actions}>
      <AppButton title="Use template" onPress={onUse} />
      {onDuplicate ? <AppButton title="Duplicate" icon={Copy} variant="ghost" onPress={onDuplicate} /> : null}
      {onDelete ? <AppButton title="Delete" icon={Trash2} variant="ghost" onPress={onDelete} /> : null}
    </View>
  </Card>
);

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
  sectionTitle: {
    ...typography.h3,
    marginTop: 8,
  },
  template: {
    gap: 14,
  },
  templateTop: {
    flexDirection: 'row',
    gap: 12,
  },
  templateMain: {
    flex: 1,
    gap: 5,
  },
  muted: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 20,
  },
  notes: {
    color: colors.ink,
    fontSize: 14,
    lineHeight: 20,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
});
