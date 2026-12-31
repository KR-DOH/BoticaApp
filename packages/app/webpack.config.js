const createExpoWebpackConfigAsync = require('@expo/webpack-config');
const path = require('path');
const fs = require('fs');

module.exports = async function (env, argv) {
  const config = await createExpoWebpackConfigAsync(env, argv);
  const rootNodeModules = path.resolve(__dirname, '../../node_modules');

  // Ruta REAL y canónica de React (pnpm symlink -> .pnpm/...). Todos los
  // imports de react (root, app, peer de react-dom) convergen aquí para
  // evitar "Invalid hook call / dispatcher is null" por doble copia.
  const reactReal = fs.realpathSync(path.join(rootNodeModules, 'react'));
  const reactDomReal = fs.realpathSync(path.join(rootNodeModules, 'react-dom'));

  config.resolve.alias = {
    ...(config.resolve.alias || {}),
    react: reactReal,
    'react-dom': reactDomReal,
    'react-dom/client': path.join(reactDomReal, 'client.js'),
    '@react-native-vector-icons/material-design-icons': path.join(
      rootNodeModules,
      '@expo/vector-icons/MaterialCommunityIcons.js'
    ),
  };

  return config;
};
