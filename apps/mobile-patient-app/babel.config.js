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
                        // Point directly to source files
                        '@medical-tourism-project/mobile-shared': path.resolve(__dirname, '../../libs/mobile/shared/src'),
                        '@medical-tourism-project/shared-constants': path.resolve(__dirname, '../../libs/shared/constants/src'),
                        '@medical-tourism-project/shared-api-contracts': path.resolve(__dirname, '../../libs/shared/api-contracts/src'),
                    },
                    extensions: ['.js', '.jsx', '.ts', '.tsx', '.json'],
                },
            ],
        ],
    };
};
