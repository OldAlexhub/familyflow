import React, {useState} from 'react';
import {Alert, StyleSheet, Text, View} from 'react-native';
import {BookOpen, ShieldCheck, Sparkles, Users} from 'lucide-react-native';
import {ScreenContainer} from '../components/ScreenContainer';
import {Card} from '../components/Card';
import {AppButton} from '../components/AppButton';
import {TextField} from '../components/TextField';
import {ColorSwatches} from '../components/Chips';
import {useAppStore} from '../store/AppStore';
import {childColors, colors, typography} from '../theme/theme';
import {createEmptyChild} from '../data/defaults';

const steps = [
  {
    title: 'Welcome to FamilyFlow',
    body: 'Build better family routines, your way. FamilyFlow is a clean command center for parent-controlled schedules, chores, and smart activity planning.',
    icon: Sparkles,
  },
  {
    title: 'Local-only privacy promise',
    body: 'No account, no backend, no cloud sync, no ads, and no tracking. Family information stays on this device unless you choose to export it.',
    icon: ShieldCheck,
  },
  {
    title: 'Add first child',
    body: 'Use a nickname and color tag. Version 1 does not use photos, child accounts, school IDs, or sensitive demographic fields.',
    icon: Users,
  },
  {
    title: 'Create first activity goal',
    body: 'Use the Smart Planner to turn a goal like 3 hours of reading by Friday into editable time blocks and optional local reminders.',
    icon: BookOpen,
  },
];

export const OnboardingScreen = () => {
  const {data, addChild, completeOnboarding} = useAppStore();
  const [index, setIndex] = useState(0);
  const [child, setChild] = useState(createEmptyChild());
  const step = steps[index];
  const Icon = step.icon;

  const next = async () => {
    if (index === 2 && data.children.length === 0) {
      if (!String(child.name || '').trim()) {
        Alert.alert('Add a child', 'Use a name or nickname to continue.');
        return;
      }
      await addChild(child);
    }
    if (index === steps.length - 1) {
      await completeOnboarding();
      return;
    }
    setIndex(current => current + 1);
  };

  const skipToApp = async () => {
    await completeOnboarding();
  };

  return (
    <ScreenContainer>
      <View style={styles.brand}>
        <Text style={styles.brandName}>FamilyFlow</Text>
        <Text style={styles.tagline}>Build better family routines, your way.</Text>
      </View>

      <Card style={styles.card}>
        <View style={styles.iconWrap}>
          <Icon size={34} color={colors.primary} strokeWidth={2.4} />
        </View>
        <Text style={typography.title}>{step.title}</Text>
        <Text style={styles.body}>{step.body}</Text>
        {index === 2 ? (
          <View style={styles.form}>
            <TextField label="Name or nickname" value={child.name} onChangeText={name => setChild({...child, name})} />
            <TextField
              label="Age range optional"
              value={child.ageRange}
              onChangeText={ageRange => setChild({...child, ageRange})}
              placeholder="Example: 6-8"
            />
            <Text style={styles.label}>Color tag</Text>
            <ColorSwatches colors={childColors} value={child.color} onChange={color => setChild({...child, color})} />
          </View>
        ) : null}
        {index === 3 ? (
          <Card style={styles.plannerNote}>
            <Text style={typography.h3}>Reminder permission stays optional</Text>
            <Text style={styles.body}>
              FamilyFlow asks for notification permission only when local reminders are enabled in Settings or on a goal.
            </Text>
          </Card>
        ) : null}
      </Card>

      <View style={styles.progressRow}>
        {steps.map((item, itemIndex) => (
          <View key={item.title} style={[styles.progressDot, itemIndex <= index && styles.progressActive]} />
        ))}
      </View>

      <View style={styles.actions}>
        <AppButton title={index === steps.length - 1 ? 'Open FamilyFlow' : 'Continue'} onPress={next} />
        <AppButton title="Skip setup" variant="ghost" onPress={skipToApp} />
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  brand: {
    paddingTop: 24,
    gap: 6,
  },
  brandName: {
    color: colors.primary,
    fontWeight: '900',
    fontSize: 18,
    textTransform: 'uppercase',
  },
  tagline: {
    color: colors.ink,
    fontSize: 18,
    fontWeight: '800',
  },
  card: {
    gap: 16,
    minHeight: 380,
    justifyContent: 'center',
  },
  iconWrap: {
    width: 70,
    height: 70,
    borderRadius: 8,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    color: colors.muted,
    fontSize: 16,
    lineHeight: 24,
  },
  form: {
    gap: 12,
  },
  label: {
    color: colors.ink,
    fontSize: 13,
    fontWeight: '800',
  },
  plannerNote: {
    backgroundColor: colors.surfaceWarm,
    gap: 8,
  },
  progressRow: {
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
  },
  progressDot: {
    width: 26,
    height: 7,
    borderRadius: 7,
    backgroundColor: colors.subtle,
  },
  progressActive: {
    backgroundColor: colors.primary,
  },
  actions: {
    gap: 10,
  },
});
