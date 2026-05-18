import React from 'react';
import {ActivityIndicator, StyleSheet, Text, View} from 'react-native';
import {enableScreens} from 'react-native-screens';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {CalendarDays, ClipboardList, Home, Settings, Sparkles} from 'lucide-react-native';
import {TodayScreen} from '../screens/TodayScreen';
import {SmartPlannerScreen} from '../screens/SmartPlannerScreen';
import {PlannerPreviewScreen} from '../screens/PlannerPreviewScreen';
import {WeekScreen} from '../screens/WeekScreen';
import {ChoresScreen} from '../screens/ChoresScreen';
import {SettingsScreen} from '../screens/SettingsScreen';
import {ChildrenScreen} from '../screens/ChildrenScreen';
import {ReportsScreen} from '../screens/ReportsScreen';
import {ProgramTemplatesScreen} from '../screens/ProgramTemplatesScreen';
import {OnboardingScreen} from '../screens/OnboardingScreen';
import {BlockDetailsScreen} from '../screens/BlockDetailsScreen';
import {useAppStore} from '../store/AppStore';
import {colors} from '../theme/theme';
import {TAB_BAR_HEIGHT, tabBarBottomOffset} from '../theme/layout';

if (process.env.NODE_ENV !== 'test') {
  enableScreens(true);
}

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const tabIcons = {
  Today: Home,
  Planner: Sparkles,
  Week: CalendarDays,
  Chores: ClipboardList,
  Settings: Settings,
};

const renderTabIcon = routeName => {
  const Icon = tabIcons[routeName] || Home;
  return ({color, size}) => <Icon size={size} color={color} strokeWidth={2.4} />;
};

const MainTabs = () => {
  const insets = useSafeAreaInsets();
  const bottomOffset = tabBarBottomOffset(insets);
  return (
    <Tab.Navigator
      screenOptions={({route}) => {
        return {
          headerShown: false,
          tabBarHideOnKeyboard: true,
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.muted,
          tabBarLabelStyle: styles.tabLabel,
          tabBarIcon: renderTabIcon(route.name),
          tabBarStyle: [
            styles.tabBar,
            {
              bottom: bottomOffset,
              height: TAB_BAR_HEIGHT,
            },
          ],
          tabBarItemStyle: styles.tabItem,
        };
      }}>
      <Tab.Screen name="Today" component={TodayScreen} />
      <Tab.Screen name="Planner" component={SmartPlannerScreen} />
      <Tab.Screen name="Week" component={WeekScreen} />
      <Tab.Screen name="Chores" component={ChoresScreen} />
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
};

export const AppNavigator = () => {
  const {data, loading} = useAppStore();
  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.primary} size="large" />
        <Text style={styles.loadingText}>Loading FamilyFlow</Text>
      </View>
    );
  }
  return (
    <Stack.Navigator screenOptions={{headerShown: false, contentStyle: {backgroundColor: colors.background}}}>
      {!data.settings.firstLaunchComplete ? (
        <Stack.Screen name="Onboarding" component={OnboardingScreen} />
      ) : (
        <>
          <Stack.Screen name="MainTabs" component={MainTabs} />
          <Stack.Screen name="Children" component={ChildrenScreen} />
          <Stack.Screen name="PlannerPreview" component={PlannerPreviewScreen} />
          <Stack.Screen name="ProgramTemplates" component={ProgramTemplatesScreen} />
          <Stack.Screen name="Reports" component={ReportsScreen} />
          <Stack.Screen name="BlockDetails" component={BlockDetailsScreen} />
        </>
      )}
    </Stack.Navigator>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    position: 'absolute',
    left: 12,
    right: 12,
    borderTopWidth: 0,
    borderRadius: 8,
    paddingTop: 8,
    paddingBottom: 7,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    elevation: 12,
    shadowColor: '#111827',
    shadowOffset: {width: 0, height: -4},
    shadowOpacity: 0.1,
    shadowRadius: 18,
  },
  tabItem: {
    paddingTop: 5,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '800',
    paddingTop: 2,
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
    gap: 12,
  },
  loadingText: {
    color: colors.muted,
    fontWeight: '800',
  },
});
