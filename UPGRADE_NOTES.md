# Upgrade Notes — Pinned Dependencies

Most dependencies in `package.json` use caret ranges. The ones listed here are
pinned to an **exact** version (or constrained through `resolutions`) for a
specific, documented reason. This file exists so those reasons survive outside
the upgrade branch's working notes.

When you touch any of these, re-verify the stated reason still holds — several
of them are only pinned because of a *current* upstream constraint that may
have been lifted since.

Current baseline: React Native 0.86.0, React 19.2.7, New Architecture +
Hermes enabled, Android `compileSdkVersion`/`targetSdkVersion` 36.

---

## Runtime dependencies

### `react` / `react-test-renderer` — `19.2.7`

**Why exact:** React Native's bundled renderer (`ReactNativeRenderer-*.js`)
performs an **exact string equality** check against `React.version` and throws
at bundle load if it differs — not a semver range check. RN 0.86.0 ships the
renderer built for React 19.2.7. A caret range that resolved to 19.2.8 would
break the app at startup, and `yarn test` at bundle load.

**To relax:** never relax to a caret. Bump both in lockstep with React Native
itself, to whatever exact version the new RN release's renderer expects.

### `react-native` — `0.86.0`

**Why exact:** the whole native stack below (Podfile.lock, Gradle config,
generated codegen, and every native module's peer range) is resolved against
this specific version. RN patch releases routinely change native build
scaffolding.

**To relax:** don't. Bump deliberately, following the rn-diff-purge diff for
the version pair and re-running both platform builds.

### `react-native-reanimated` — `4.5.1`

**Why exact:** reanimated 4.x requires a matching `react-native-worklets`
(peer: `react-native-worklets: 0.10.x`) and declares `react-native: "0.83 - 0.86"`.
The two packages ship coupled native code; a caret range on either side can
resolve to a mismatched pair that compiles but misbehaves at runtime.
Reanimated is also the single most build-fragile dependency in this project —
every RN minor from 0.78 through 0.84 required a forced bump or a patch here.

**To relax:** once a reanimated release exists whose `react-native-worklets`
peer is a range rather than an exact minor line, and both platforms have been
rebuilt against it. 4.5.3 is available at the time of writing but was not
adopted in this upgrade; adopting it requires re-running both native builds.

### `react-native-worklets` — `0.10.2`

**Why exact:** this is reanimated 4.5.1's required peer (`0.10.x`), and its own
peer range is `react-native: "0.83 - 0.86"`. It also owns the Babel plugin
(`react-native-worklets/plugin`, wired in `babel.config.js`) and a Jest
resolver (`jest.config.js`) — both are version-coupled to the installed native
code.

**To relax:** always bump together with `react-native-reanimated`, never
independently.

### `react-native-gesture-handler` — `3.0.2`

**Why exact:** gesture-handler 3.x is the release line that pairs with the
reanimated-4 / worklets stack, and its iOS code is guarded on
`REACT_NATIVE_MINOR_VERSION` injected by its own podspec. Historically
(RN 0.80 / 0.81) each RN minor required a specific gesture-handler patch
release to compile at all, so this one is verified per RN version rather than
floated.

**To relax:** a newer stable exists (3.1.0) but was not adopted here; bumping
requires a full Android + iOS native rebuild plus a gesture smoke test
(bottom-sheet open / drag-to-dismiss, in-sheet taps), because gesture
negotiation between gesture-handler and RN core's touch responder has silently
regressed on this project before.

### `react-native-mmkv` — `4.3.2`

**Why exact:** v4 moved MMKV from direct JSI to the Nitro Modules
HybridObject framework, so its native code is ABI-coupled to the exact
`react-native-nitro-modules` build it was compiled against (MMKV's own peer
declaration is only `"*"`, which is not tight enough to be safe). The v4 API
also differs from v3 (`createMMKV()` factory instead of `new MMKV()`), and this
project carries a Jest mock (`__mocks__/nitroModulesMock.js`) that exists
purely to work around v4's load-time `TurboModuleRegistry.getEnforcing` call.

**To relax:** bump only together with `react-native-nitro-modules`, to the
nitro version MMKV's release notes name.

### `react-native-nitro-modules` — `0.36.1`

**Why exact:** required peer of `react-native-mmkv@4.3.2`; the two must be the
pair upstream built and tested together. Nitro's generated C++ interface
changes between minors.

**To relax:** same as `react-native-mmkv` — the two move as one unit.

### `react-native-safe-area-context` — `5.8.0`

**Why exact:** this is a Fabric/New-Architecture native component that the app
root depends on (`src/Providers/AppProvider.tsx` wraps everything in
`SafeAreaProvider` + `SafeAreaView`), and it is what makes Android's enforced
edge-to-edge mode (`targetSdkVersion` 36) render correctly. During the RN 0.86
upgrade, version 5.2.0 was reported to abort natively on Android/New
Architecture inside `RNCSafeAreaViewShadowNode::adjustLayoutWithState`; 5.8.0
was verified crash-free on an API 36 emulator with real inset application
(measured root content bounds `[0,156][1280,2784]` on a 1280x2856 screen).
Pinned so that verification result is what actually ships.

**To relax:** safe to move to a caret range once a second version has been
verified on Android/New Architecture with the app's own root layout.

### `react-native-vector-image` — `0.5.2`

**Why exact — and why it is not the latest:** every release after 0.5.2
(0.5.3, and the whole 0.6.x line) adds a hard `expo: ">=47.0.0"`
peerDependency. This is a bare React Native CLI project with no Expo
installed, so those versions cannot be satisfied. 0.5.2 is the last
Expo-free release.

**To relax:** once upstream makes the `expo` peer optional again — or, more
likely, when this package is removed. It is currently unreferenced from `src/`
(it is only wired into the iOS build phase), so dropping it entirely is a
reasonable follow-up.

---

## Dev dependencies

### `typescript` — `6.0.3`

**Why exact:** `@typescript-eslint/parser` and
`@typescript-eslint/eslint-plugin` (pulled in by
`@react-native/eslint-config@0.86.0`) both declare
`typescript: ">=4.8.4 <6.1.0"`. A `^6.0.3` caret would allow 6.1.0+ and break
that peer range, so the version is held below the ceiling explicitly.

**To relax:** once `@typescript-eslint` raises its `<6.1.0` ceiling (and
`@react-native/eslint-config` ships the newer `@typescript-eslint`), this can
become a caret again.

### `reactotron-react-native` — `5.2.0`

**Why exact:** 5.1.x reached into React Native's private internals
(`Libraries/Network/XHRInterceptor`), which RN 0.79 moved, breaking
`yarn test` at import time. 5.2.0 vendors its own interceptor instead — but it
reads the global `XMLHttpRequest` at *module-load* time, which React Native's
Jest environment does not polyfill, so this project carries a dedicated stub
(`__mocks__/reactotronMock.js`, wired through `jest.config.js`'s
`moduleNameMapper`). That workaround is written against 5.2.0's specific
load-time behaviour.

**To relax:** any bump must be accompanied by re-checking whether the Jest
mock is still needed / still correct.

### `@react-native/*` and `@react-native-community/cli*`

`@react-native/babel-preset`, `@react-native/eslint-config`,
`@react-native/jest-preset`, `@react-native/metro-config`,
`@react-native/typescript-config` are pinned at `0.86.0`, and the three
`@react-native-community/cli*` packages at `20.2.0`.

**Why exact:** these are versioned in lockstep with `react-native` itself and
are peer-required by it. `@react-native/jest-preset` in particular is an
*optional* peer of RN, so `yarn install` will not warn if it drifts — only
`yarn test` will fail, at bundle load.

**To relax:** don't. Move all of them together with `react-native`.

### `@types/react` — `19.2.17` (plus a `resolutions` entry)

**Why exact + `resolutions`:** `@types/react-native-vector-icons` depends on
`@types/react-native@^0.70`, which depends on `@types/react@*` — that pulled a
second, stale `@types/react` copy into the tree. With two copies installed,
vector-icons' class components are not structurally assignable to this
project's `JSX.Element`, which previously forced
`as unknown as React.ComponentType<...>` casts at every icon usage. The
`resolutions` entry collapses the tree to one copy and those casts are gone.

**To relax:** once `@types/react-native-vector-icons` stops depending on the
deprecated `@types/react-native` package (or `react-native-vector-icons`
ships its own types), the `resolutions` entry can be dropped — verify with
`npx tsc --noEmit` and by confirming `yarn why @types/react` reports a single
version.

---

## Not a version pin, but related

- **`eslint.config.js`** deliberately filters the `ft-flow` block out of
  `@react-native/eslint-config/flat` and re-adds `@babel/eslint-parser` on its
  own. `eslint-plugin-ft-flow` peer-caps ESLint at `^8.1.0`; dropping it is
  what allows `eslint@^9`. `@react-native/eslint-config/flat.js` still
  `require()`s ft-flow at module load, so a cosmetic peer warning remains — the
  plugin is never registered or used.
- **`android/gradle.properties`** sets `edgeToEdgeEnabled=false`, but note that
  from `targetSdkVersion` 35 onward Android enforces edge-to-edge regardless;
  insets are handled in JS via `SafeAreaProvider` / `SafeAreaView`.
</content>
