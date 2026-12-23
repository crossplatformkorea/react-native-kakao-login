const path = require('path');
const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');

const library = path.resolve(__dirname, '..');
const libraryModules = path.join(library, 'node_modules') + path.sep;

/**
 * Metro configuration
 * https://reactnative.dev/docs/metro
 *
 * `@react-native-seoul/kakao-login` is a link to the parent folder, so a change
 * there shows up here right away. Its own `node_modules` has another version of
 * React Native, and an app can only have one.
 *
 * @type {import('@react-native/metro-config').MetroConfig}
 */
const config = {
  watchFolders: [library],
  resolver: {
    blockList: new RegExp(
      `^${libraryModules.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`,
    ),
    extraNodeModules: {
      'react-native': path.join(__dirname, 'node_modules/react-native'),
    },
  },
};

module.exports = mergeConfig(getDefaultConfig(__dirname), config);
