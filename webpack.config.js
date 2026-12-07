const defaultConfig = require('@wordpress/scripts/config/webpack.config');

module.exports = {
  ...defaultConfig,
  entry: {
    index: './src/index.tsx',
    'frontend-widgets': './src/frontend-widgets.ts',
  },
};