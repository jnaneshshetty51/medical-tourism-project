module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      [
        'module-resolver',
        {
          root: ['./'],
          alias: {
            '@': './src',
            '@features': './src/features',
            '@components': './src/components',
            '@services': './src/services',
            '@store': './src/store',
            '@hooks': './src/hooks',
            '@utils': './src/utils',
            '@types': './src/types',
            '@constants': './src/constants',
            '@medical-tourism-project/mobile-shared': '../../libs/mobile/shared/src/index.ts',
            '@medical-tourism-project/shared-constants': '../../libs/shared/constants/src/index.ts',
            '@medical-tourism-project/shared-api-contracts': '../../libs/shared/api-contracts/src/index.ts',
          },
        },
      ],
      'react-native-reanimated/plugin',
    ],
  };
};

