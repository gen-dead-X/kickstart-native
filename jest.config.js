module.exports = {
  preset: '@react-native/jest-preset',
  // react-native-worklets (a dependency of react-native-reanimated 4, in turn
  // required by @gorhom/bottom-sheet) ships a jest resolver that skips its
  // `.native.ts` files, which otherwise try to load a real native
  // WorkletsTurboModule that doesn't exist under Jest and throw
  // "Cannot read properties of undefined (reading 'loadUnpackers')".
  resolver: '<rootDir>/node_modules/react-native-worklets/jest/resolver.js',
  moduleNameMapper: {
    '\\.css$': '<rootDir>/__mocks__/cssMock.js',
    // See __mocks__/reactotronMock.js for why this is needed as of
    // reactotron-react-native 5.2.0.
    '^reactotron-react-native$': '<rootDir>/__mocks__/reactotronMock.js',
    // See __mocks__/nitroModulesMock.js for why this is needed as of
    // react-native-mmkv 4 (which moved to the Nitro Modules framework, whose
    // react-native-nitro-modules peer crashes on import under Jest).
    '^react-native-nitro-modules$': '<rootDir>/__mocks__/nitroModulesMock.js',
  },
  // react-native-gesture-handler (a dependency of @gorhom/bottom-sheet) ships
  // a native TurboModule that isn't available under Jest; its own package
  // provides this setup file to mock it, per the library's documented Jest
  // setup instructions.
  setupFiles: [
    '<rootDir>/node_modules/react-native-gesture-handler/jestSetup.js',
  ],
  // The default react-native preset's transformIgnorePatterns only lets
  // (jest-)?react-native / @react-native(-community) source through the
  // transformer. @react-navigation packages ship untranspiled source and
  // raw image assets too, so they need to be transformed as well (per
  // React Navigation's own Jest testing guide), otherwise Jest tries to
  // parse their PNG assets as JavaScript.
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|@react-navigation|@gorhom|react-native-.*|nativewind|react-native-css-interop)/)',
  ],
};
