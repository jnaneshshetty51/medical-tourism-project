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
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, 'node_modules'),
];

// 3. Force Metro to resolve monorepo packages and core dependencies correctly
config.resolver.extraNodeModules = {
  '@medical-tourism-project/mobile-shared': path.resolve(monorepoRoot, 'libs/mobile/shared'),
  '@medical-tourism-project/shared-constants': path.resolve(monorepoRoot, 'libs/shared/constants'),
  '@medical-tourism-project/shared-api-contracts': path.resolve(monorepoRoot, 'libs/shared/api-contracts'),
  'react': path.resolve(projectRoot, 'node_modules/react'),
  'react-native': path.resolve(projectRoot, 'node_modules/react-native'),
  'react-dom': path.resolve(projectRoot, 'node_modules/react-dom'),
  'react-native-web': path.resolve(projectRoot, 'node_modules/react-native-web'),
};

// 4. Ensure TypeScript files and all required extensions are resolved
config.resolver.sourceExts = [...config.resolver.sourceExts, 'ts', 'tsx', 'mjs', 'cjs'];

module.exports = config;
