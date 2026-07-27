/**
 * Flat ESLint config (ESLint 9+).
 *
 * Built on top of `@react-native/eslint-config`'s own flat export
 * (`@react-native/eslint-config/flat`), minus the `ft-flow` plugin/override
 * block. This repo is TypeScript-only (no Flow-syntax `.js` files anywhere
 * under `src/`), so the `ft-flow` plugin has nothing to lint. Dropping it
 * also removes the only dependency in this chain that caps `eslint` at
 * `^8.1.0`, which is what let `eslint` itself be bumped to v9 here.
 *
 * @format
 */

const reactNativeFlatConfig = require('@react-native/eslint-config/flat');

module.exports = [
  {
    ignores: [
      'node_modules/**',
      'ios/**',
      'android/**',
      '.yarn/**',
      'coverage/**',
    ],
  },

  // Everything from `@react-native/eslint-config/flat` except the block
  // that registers the `ft-flow` plugin for `**/*.js` files.
  ...reactNativeFlatConfig.filter(
    config => !(config.plugins && 'ft-flow' in config.plugins),
  ),
];
