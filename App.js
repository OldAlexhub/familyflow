import React, {useCallback, useEffect, useState} from 'react';
import {AppState, StatusBar, StyleSheet, Text, View} from 'react-native';
import {NavigationContainer, DefaultTheme} from '@react-navigation/native';
import {SafeAreaProvider, useSafeAreaInsets} from 'react-native-safe-area-context';
import {Lock} from 'lucide-react-native';
import {AppProvider, useAppStore} from './src/store/AppStore';
import {AppNavigator} from './src/navigation/AppNavigator';
import {AppButton} from './src/components/AppButton';
import {colors, typography} from './src/theme/theme';
import {AppLockService} from './src/services/appLockService';

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.background,
    card: colors.surface,
    text: colors.ink,
    border: colors.border,
    primary: colors.primary,
  },
};

function AppGate() {
  const {data, loading} = useAppStore();
  const [locked, setLocked] = useState(false);
  const [checking, setChecking] = useState(false);
  const insets = useSafeAreaInsets();

  const unlock = useCallback(async () => {
    if (!data.settings.appLockEnabled) {
      setLocked(false);
      return;
    }
    setChecking(true);
    const ok = await AppLockService.authenticate('Confirm your device screen lock to open FamilyFlow.');
    setChecking(false);
    setLocked(!ok);
  }, [data.settings.appLockEnabled]);

  useEffect(() => {
    if (loading) {
      return;
    }
    if (data.settings.appLockEnabled) {
      setLocked(true);
      unlock();
    } else {
      setLocked(false);
    }
  }, [loading, data.settings.appLockEnabled, unlock]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', state => {
      if (state !== 'active' && data.settings.appLockEnabled) {
        setLocked(true);
      }
    });
    return () => subscription.remove();
  }, [data.settings.appLockEnabled]);

  if (locked && !loading) {
    return (
      <View style={[styles.locked, {paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24}]}>
        <View style={styles.lockIcon}>
          <Lock size={36} color={colors.primary} />
        </View>
        <Text style={typography.title}>FamilyFlow is locked</Text>
        <Text style={styles.lockBody}>Use your Android device screen lock to continue. No passwords or biometric data are stored by FamilyFlow.</Text>
        <AppButton title="Unlock" icon={Lock} onPress={unlock} loading={checking} />
      </View>
    );
  }

  return <AppNavigator />;
}

function App() {
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" backgroundColor={colors.background} />
      <AppProvider>
        <NavigationContainer theme={navTheme}>
          <AppGate />
        </NavigationContainer>
      </AppProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  locked: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: 22,
    justifyContent: 'center',
    gap: 16,
  },
  lockIcon: {
    width: 72,
    height: 72,
    borderRadius: 8,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockBody: {
    color: colors.muted,
    fontSize: 16,
    lineHeight: 24,
  },
});

export default App;
