const path = require('path');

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
            '@medical-tourism-project/mobile-shared': '../../libs/mobile/shared/src',
            '@medical-tourism-project/shared-constants': '../../libs/shared/constants/src',
            '@medical-tourism-project/shared-api-contracts': '../../libs/shared/api-contracts/src',
          },
          extensions: ['.js', '.jsx', '.ts', '.tsx', '.json'],
        },
      ],
      'react-native-reanimated/plugin',
    ],
  };
};
