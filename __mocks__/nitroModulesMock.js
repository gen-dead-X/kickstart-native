// react-native-nitro-modules (a peer of react-native-mmkv@4, which moved to
// the Nitro Modules native-module framework) resolves `TurboModuleRegistry
// .getEnforcing('NitroModules')` unconditionally at module-import time (see
// its src/turbomodule/NativeNitroModules.ts), before any of its exports are
// even used. Under Jest there is no native "NitroModules" Turbo Module
// registered, so merely importing the package throws "Failed to get
// NitroModules: The native 'NitroModules' Turbo/Native-Module could not be
// found" and crashes the whole test file — this happens even though
// react-native-mmkv's own createMMKV() has an isTest() branch that returns a
// pure-JS mock (createMockMMKV, which never touches NitroModules), because
// that branch is only reached *after* the eager top-level import already
// blew up.
//
// This is a known, still-open upstream gap (no official Jest support is
// shipped): https://github.com/mrousavy/react-native-mmkv/issues/934 and
// https://github.com/mrousavy/react-native-mmkv/issues/945. The documented
// community workaround is to replace the module with an empty stub during
// tests so the native-module lookup never runs; react-native-mmkv's mock
// path (createMockMMKV) doesn't call into react-native-nitro-modules at all,
// so an empty object is a safe stand-in. Wired in via `moduleNameMapper` in
// jest.config.js.
module.exports = {};
