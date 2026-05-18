module.exports = {
  preset: '@react-native/jest-preset',
  transformIgnorePatterns: [
    'node_modules/(?!(react-native|@react-native|@react-navigation|react-native-safe-area-context|react-native-screens|react-native-svg|lucide-react-native|react-native-device-info)/)',
  ],
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
};
