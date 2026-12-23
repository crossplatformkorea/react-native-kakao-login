import reactNativeConfig from '@react-native/eslint-config/flat';

export default [
  { ignores: ['node_modules/**', 'ios/Pods/**', 'android/**', 'dist/**'] },
  ...reactNativeConfig,
  {
    settings: { react: { version: 'detect' } },
    rules: {
      // Sample screens, kept short on purpose.
      'react-native/no-inline-styles': 'off',
      'no-alert': 'off',
    },
  },
];
