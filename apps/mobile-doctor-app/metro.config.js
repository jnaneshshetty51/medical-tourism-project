const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const projectRoot = __dirname;
const monorepoRoot = path.resolve(projectRoot, '../..');

const config = getDefaultConfig(projectRoot);

// 1. Watch all files within the monorepo
config.watchFolders = [
    projectRoot,
    path.resolve(monorepoRoot, 'libs'),
    path.resolve(monorepoRoot, 'packages'),
    path.resolve(monorepoRoot, 'node_modules'),
];

// 2. Let Metro know where to look for packages
// Priority is local node_modules, then monorepo root
config.resolver.nodeModulesPaths = [
    path.resolve(projectRoot, 'node_modules'),
    // path.resolve(monorepoRoot, 'node_modules'),
];

// 3. Force Metro to resolve monorepo packages and core dependencies correctly
config.resolver.extraNodeModules = {
    // Monorepo libs
    '@medical-tourism-project/mobile-shared': path.resolve(monorepoRoot, 'libs/mobile/shared'),
    '@medical-tourism-project/shared-constants': path.resolve(monorepoRoot, 'libs/shared/constants'),
    '@medical-tourism-project/shared-api-contracts': path.resolve(monorepoRoot, 'libs/shared/api-contracts'),
    '@medical-tourism-project/react-native-screen-capture': path.resolve(monorepoRoot, 'packages/react-native-screen-capture'),

    // Force shared libraries to use the app's versions of core dependencies
    'react': path.resolve(projectRoot, 'node_modules/react'),
    'react-native': path.resolve(projectRoot, 'node_modules/react-native'),
    'react-dom': path.resolve(projectRoot, 'node_modules/react-dom'),
    'react-native-web': path.resolve(projectRoot, 'node_modules/react-native-web'),
    'expo-linking': path.resolve(projectRoot, 'node_modules/expo-linking'),
    'expo-network': path.resolve(projectRoot, 'node_modules/expo-network'),
    'expo-document-picker': path.resolve(projectRoot, 'node_modules/expo-document-picker'),
    'expo-file-system': path.resolve(projectRoot, 'node_modules/expo-file-system'),
    'expo-notifications': path.resolve(projectRoot, 'node_modules/expo-notifications'),
    'expo-local-authentication': path.resolve(projectRoot, 'node_modules/expo-local-authentication'),
    'expo-secure-store': path.resolve(projectRoot, 'node_modules/expo-secure-store'),
    'react-native-webrtc': path.resolve(projectRoot, 'node_modules/react-native-webrtc'),
    'socket.io-client': path.resolve(projectRoot, 'node_modules/socket.io-client'),
    'react-native-reanimated': path.resolve(projectRoot, 'node_modules/react-native-reanimated'),
};

// 4. Ensure TypeScript files and all required extensions are resolved
config.resolver.sourceExts = [...config.resolver.sourceExts, 'ts', 'tsx', 'mjs', 'cjs'];

module.exports = config;
