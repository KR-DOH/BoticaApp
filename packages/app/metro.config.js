const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');
const fs = require('fs');

const config = getDefaultConfig(__dirname);

const rootNodeModules = path.resolve(__dirname, '../../node_modules');
const appNodeModules = path.resolve(__dirname, 'node_modules');

// pnpm crea symlinks en node_modules que apuntan a .pnpm/<pkg>/node_modules/<pkg>.
// Metro no los sigue por defecto: resolvemos cada uno a su ruta real y se lo
// damos como extraNodeModules + watchFolders para que el bundle web funcione.
const extraNodeModules = {};
for (const name of fs.readdirSync(appNodeModules)) {
  if (name.startsWith('.')) continue;
  const candidate = path.join(appNodeModules, name);
  try {
    const stat = fs.lstatSync(candidate);
    if (stat.isSymbolicLink()) {
      const real = fs.realpathSync(candidate);
      if (fs.existsSync(real)) extraNodeModules[name] = real;
    }
  } catch (_) {}
}

config.watchFolders = [
  ...(config.watchFolders || []),
  rootNodeModules,
  appNodeModules,
];

config.resolver = {
  ...config.resolver,
  disableHierarchicalLookup: false,
  nodeModulesPaths: [appNodeModules, rootNodeModules],
  sourceExts: [
    ...(config.resolver.sourceExts || []),
    'mjs',
    'cjs',
  ],
  extraNodeModules: {
    ...(config.resolver.extraNodeModules || {}),
    ...extraNodeModules,
  },
};

module.exports = config;
