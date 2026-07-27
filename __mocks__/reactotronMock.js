// reactotron-react-native@5.2.0's XHR interceptor reads the global
// `XMLHttpRequest` at module-load time (rather than requiring RN's own
// implementation, as older versions did), so importing the real package
// under Jest throws `ReferenceError: XMLHttpRequest is not defined` — Jest's
// react-native test environment never polyfills that global. Reactotron is
// dev-only tooling (App.tsx only requires ReactotronConfig.js when
// `__DEV__`, which Jest sets to true) and is never exercised by test
// assertions, so this stub — used via `moduleNameMapper` in jest.config.js —
// swaps in a no-op chainable API during tests instead.
const chainable = {
  configure: () => chainable,
  useReactNative: () => chainable,
  connect: () => chainable,
};

module.exports = chainable;
module.exports.default = chainable;
