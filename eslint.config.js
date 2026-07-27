/**
 * Flat ESLint config (ESLint 9+).
 *
 * Built on top of `@react-native/eslint-config`'s own flat export
 * (`@react-native/eslint-config/flat`), minus the `ft-flow` plugin/override
 * block. This repo has no *Flow-syntax* `.js` files — the handful of tracked
 * `.js` files (root config files, `__mocks__/*`) are plain CJS/ESM — so the
 * `ft-flow` plugin has nothing to lint. Dropping it also removes the only
 * dependency in this chain that caps `eslint` at `^8.1.0`, which is what let
 * `eslint` itself be bumped to v9 here.
 *
 * Upstream bundled the `@babel/eslint-parser` assignment for `.js` files into
 * that same ft-flow block, so it is re-added below on its own: without it,
 * `.js` files fall back to `espree`, which cannot parse any syntax newer than
 * the configured `ecmaVersion` (e.g. new Babel-transformed proposals).
 *
 * @format
 */

const babelParser = require('@babel/eslint-parser');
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

  // Restore the `@babel/eslint-parser` half of the block filtered out above.
  {
    files: ['**/*.js'],
    languageOptions: {parser: babelParser},
  },
];
