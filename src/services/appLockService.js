import {NativeModules, Platform} from 'react-native';

const NativeFamilyFlow = NativeModules.FamilyFlowNative;

export const AppLockService = {
  async canAuthenticate() {
    if (Platform.OS !== 'android' || !NativeFamilyFlow) {
      return false;
    }
    try {
      return Boolean(await NativeFamilyFlow.canAuthenticate());
    } catch (error) {
      return false;
    }
  },

  async authenticate(reason = 'Confirm your device screen lock to open FamilyFlow.') {
    if (Platform.OS !== 'android' || !NativeFamilyFlow) {
      return false;
    }
    try {
      return Boolean(await NativeFamilyFlow.authenticate(reason));
    } catch (error) {
      return false;
    }
  },
};
