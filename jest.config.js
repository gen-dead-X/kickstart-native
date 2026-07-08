module.exports = {
  preset: 'react-native',
  moduleNameMapper: {
    '\\.css$': '<rootDir>/__mocks__/cssMock.js',
    // See __mocks__/reactotronMock.js for why this is needed as of
    // reactotron-react-native 5.2.0.
    '^reactotron-react-native$': '<rootDir>/__mocks__/reactotronMock.js',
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
