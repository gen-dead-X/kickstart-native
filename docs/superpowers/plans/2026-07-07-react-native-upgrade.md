# React Native 0.76.5 → 0.86.0 Upgrade Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Upgrade the `kickstart-native-cli` boilerplate from React Native 0.76.5 to 0.86.0, one minor version at a time, with a full iOS + Android build/run smoke test after every bump, and bring all third-party native-module dependencies to their latest compatible versions.

**Architecture:** Each task bumps `react-native` + the matching `@react-native/*` / `react` / `@react-native-community/cli` versions to the exact, verified-compatible numbers below (sourced from the npm registry's `peerDependencies` and the official `react-native-community/template` repo tags — not guessed), applies the native-project diff via `npx react-native upgrade <version>`, then verifies with lint + typecheck + tests + a real iOS/Android build-and-run before committing. Reanimated/gesture-handler/worklets and MMKV get dedicated tasks after RN itself reaches 0.86.0, because their latest major versions have a hard `react-native` peer floor that isn't met until then.

**Tech Stack:** React Native, React, TypeScript, Yarn 3 (Berry), CocoaPods, Gradle, Jest, ESLint, Prettier, Nativewind/Tailwind, Reanimated, Gesture Handler, MMKV.

## Global Constraints

- Every version bump is its own commit (`chore: upgrade to react-native X.Y.Z` or equivalent) — never squash multiple RN versions into one commit.
- Never carry a known-broken step forward: a task isn't done until `yarn lint`, `npx tsc --noEmit`, `yarn test`, and both `yarn ios` / `yarn android` succeed.
- Only bump a third-party dependency to a version whose own `peerDependencies` are satisfied by the RN version installed at that point in the sequence (verified via `npm view <pkg>@<version> peerDependencies` if ever in doubt — don't assume `latest` is installable).
- Keep New Architecture (`newArchEnabled=true`) and Hermes enabled throughout — do not disable either while debugging; if a build breaks, fix the underlying incompatibility.
- Node engine floor: this repo's already-active Node is v24.13.0, which satisfies every floor in this plan (`>=18` through `^24.3.0 || ...`) — no local Node reinstall is required, only `package.json`/README text updates at the tasks that call for it.
- Follow the existing repo conventions: plain `pod install` (no `bundle exec` — this repo's `pod:install` script never uses it), Yarn (not npm) for JS installs.

---

## Version & Dependency Reference Table

Confirmed via `npm view react-native@<version> peerDependencies engines` and the `react-native-community/template` repo (not guesses):

| Task | RN version | react | @types/react | node engine floor | @react-native-community/cli |
|---|---|---|---|---|---|
| 2 | 0.77.3 | 18.3.1 (unchanged) | ^18.2.6 (unchanged) | >=18 | 15.0.1 (unchanged) |
| 3 | 0.78.3 | **19.0.0** | ^19.0.0 | >=18 | 15.0.1 |
| 4 | 0.79.7 | 19.0.0 | ^19.0.0 | >=18 | **18.0.0** |
| 5 | 0.80.3 | **19.1.0** | ^19.1.0 | >=18 | **19.1.2** |
| 6 | 0.81.6 | **19.1.4** | ^19.1.4 | **>=20.19.4** | **20.0.0** |
| 7 | 0.82.1 | 19.1.4 (unchanged) | ^19.1.4 (unchanged) | >=20.19.4 | 20.0.0 |
| 8 | 0.83.10 | **19.2.0** | ^19.1.1 | >=20.19.4 | 20.0.0 |
| 9 | 0.84.1 | **19.2.3** | ^19.1.1 | >=20.19.4 | **20.1.0** |
| 10 | 0.85.3 | 19.2.3 (unchanged) | ^19.1.1 | **^20.19.4 \|\| ^22.13.0 \|\| ^24.3.0 \|\| >=25.0.0** | 20.1.0 |
| 11 | 0.86.0 | **19.2.7** (latest) | **19.2.17** (latest) | ^20.19.4 \|\| ^22.13.0 \|\| ^24.3.0 \|\| >=25.0.0 | **20.2.0** (latest) |

Third-party dependencies with hard `react-native` peer floors above the current version (confirmed via `npm view`):
- `react-native-reanimated@4.5.1` → peer `react-native: "0.83 - 0.86"`, plus new peer `react-native-worklets: "0.10.x"`
- `react-native-gesture-handler@3.0.2` → wide peer, but paired with the reanimated 4 major as one coupled bump
- `react-native-screens@4.25.2` → peer `react-native: ">=0.82.0"`
- `react-native-mmkv@4.3.2` → wide peer, but requires new peer `react-native-nitro-modules`

---

### Task 1: Baseline verification and branch prep

**Files:** none modified — verification only.

- [ ] **Step 1: Confirm working tree is clean and on the upgrade branch**

```bash
git status
git branch --show-current
```
Expected: clean tree, on a branch dedicated to this upgrade (create one if you're on `main`: `git checkout -b feature/rn-upgrade-0.86`).

- [ ] **Step 2: Capture the pre-upgrade baseline so regressions are attributable**

```bash
yarn lint
npx tsc --noEmit
yarn test
```
Expected: all three pass on the current 0.76.5 codebase. If any fail today, fix them first — an upgrade must not be blamed for pre-existing breakage.

- [ ] **Step 3: Confirm both platforms currently build and run**

Boot an iOS Simulator and an Android emulator, then:

```bash
yarn ios
yarn android
```
Expected: app launches on both, home screen renders, bottom tab navigation works, and the theme toggler (light/dark) visibly switches the UI — these are the exact regression checks to repeat after every future step.

- [ ] **Step 4: No commit needed** — this task only establishes the baseline.

---

### Task 2: Upgrade to react-native 0.77.3

**Files:**
- Modify: `package.json` (react-native + @react-native/* versions)
- Modify: native files touched by the upgrade diff (`ios/*.pbxproj`, `ios/Podfile.lock`, `android/build.gradle`, `android/gradle.properties`, `android/app/build.gradle`, etc. — exact set determined by the diff tool itself)

- [ ] **Step 1: Bump react-native and @react-native/* in package.json**

```json
"react-native": "0.77.3",
```
and in devDependencies:
```json
"@react-native/babel-preset": "0.77.3",
"@react-native/eslint-config": "0.77.3",
"@react-native/metro-config": "0.77.3",
"@react-native/typescript-config": "0.77.3",
```
(react, @types/react, and @react-native-community/cli stay unchanged per the reference table — 0.77.3's peer range is still `react: ^18.2.0`.)

- [ ] **Step 2: Install and apply the native upgrade diff**

```bash
yarn install
npx react-native upgrade 0.77.3
```
This fetches the official diff between the currently-installed version and 0.77.3 and applies it to `ios/` and `android/`. When prompted about conflicts, keep this repo's customizations (bundle identifier, `MainActivity.kt`'s `onCreate(savedInstanceState: Bundle?)` override, `MainApplication.kt`'s package list) and accept the template's changes everywhere else (Gradle wrapper, Podfile boilerplate, Xcode project settings).

- [ ] **Step 3: Reinstall pods and rebuild**

```bash
cd ios && pod install --repo-update && cd ..
```

- [ ] **Step 4: Verify**

```bash
yarn lint
npx tsc --noEmit
yarn test
yarn ios
yarn android
```
Expected: all pass; app launches and behaves identically to the Task 1 baseline on both platforms.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "chore: upgrade to react-native 0.77.3"
```

---

### Task 3: Upgrade to react-native 0.78.3 (React 18 → 19)

This is the React major-version boundary — RN 0.78 raises the peer floor to React 19. This is the highest-risk step so far: React 19 removes several legacy APIs (e.g. `propTypes`/`defaultProps` on function components, the old JSX transform assumptions) and changes `ref` handling. This repo's `src/` uses function components with hooks throughout (no legacy `propTypes` usage found in the current codebase), so the expected blast radius is low, but re-check after bumping.

**Files:**
- Modify: `package.json` (react-native, @react-native/*, react, react-test-renderer, @types/react, @types/react-test-renderer)
- Modify: native files touched by the upgrade diff

- [ ] **Step 1: Bump versions in package.json**

dependencies:
```json
"react": "19.0.0",
"react-native": "0.78.3",
```
devDependencies:
```json
"@react-native/babel-preset": "0.78.3",
"@react-native/eslint-config": "0.78.3",
"@react-native/metro-config": "0.78.3",
"@react-native/typescript-config": "0.78.3",
"@types/react": "^19.0.0",
"@types/react-test-renderer": "^19.0.0",
"react-test-renderer": "19.0.0",
```

- [ ] **Step 2: Install and apply the native upgrade diff**

```bash
yarn install
npx react-native upgrade 0.78.3
cd ios && pod install --repo-update && cd ..
```

- [ ] **Step 3: Verify**

```bash
yarn lint
npx tsc --noEmit
yarn test
yarn ios
yarn android
```
If `tsc` surfaces React 19 type errors (e.g. around `ReactNode`, `useRef` without an initial value, or JSX namespace changes), fix them at the call site — do not add blanket `@ts-ignore`. Expected: all green; same manual smoke test as Task 1 (home screen, tab nav, theme toggle).

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "chore: upgrade to react-native 0.78.3 (React 19)"
```

---

### Task 4: Upgrade to react-native 0.79.7

**Files:**
- Modify: `package.json` (react-native, @react-native/*, @react-native-community/cli*)
- Modify: native files touched by the upgrade diff

- [ ] **Step 1: Bump versions in package.json**

```json
"react-native": "0.79.7",
```
devDependencies:
```json
"@react-native/babel-preset": "0.79.7",
"@react-native/eslint-config": "0.79.7",
"@react-native/metro-config": "0.79.7",
"@react-native/typescript-config": "0.79.7",
"@react-native-community/cli": "18.0.0",
"@react-native-community/cli-platform-android": "18.0.0",
"@react-native-community/cli-platform-ios": "18.0.0",
```
(react stays 19.0.0 — 0.79.7's peer is still `^19.0.0`.)

- [ ] **Step 2: Install and apply the native upgrade diff**

```bash
yarn install
npx react-native upgrade 0.79.7
cd ios && pod install --repo-update && cd ..
```

- [ ] **Step 3: Verify**

```bash
yarn lint
npx tsc --noEmit
yarn test
yarn ios
yarn android
```

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "chore: upgrade to react-native 0.79.7"
```

---

### Task 5: Upgrade to react-native 0.80.3

**Files:**
- Modify: `package.json` (react-native, @react-native/*, react, react-test-renderer, @types/react, @types/react-test-renderer, cli*)
- Modify: native files touched by the upgrade diff

- [ ] **Step 1: Bump versions in package.json**

```json
"react": "19.1.0",
"react-native": "0.80.3",
```
devDependencies:
```json
"@react-native/babel-preset": "0.80.3",
"@react-native/eslint-config": "0.80.3",
"@react-native/metro-config": "0.80.3",
"@react-native/typescript-config": "0.80.3",
"@react-native-community/cli": "19.1.2",
"@react-native-community/cli-platform-android": "19.1.2",
"@react-native-community/cli-platform-ios": "19.1.2",
"@types/react": "^19.1.0",
"@types/react-test-renderer": "^19.1.0",
"react-test-renderer": "19.1.0",
```

- [ ] **Step 2: Install and apply the native upgrade diff**

```bash
yarn install
npx react-native upgrade 0.80.3
cd ios && pod install --repo-update && cd ..
```

- [ ] **Step 3: Verify**

```bash
yarn lint
npx tsc --noEmit
yarn test
yarn ios
yarn android
```

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "chore: upgrade to react-native 0.80.3"
```

---

### Task 6: Upgrade to react-native 0.81.6 (Node engine floor raised)

RN 0.81 raises the minimum Node version to `>=20.19.4`. The active Node (v24.13.0) already satisfies this — only the declared floor in `package.json`/README needs to change, not the actual installed Node.

**Files:**
- Modify: `package.json` (react-native, @react-native/*, react, react-test-renderer, @types/react, @types/react-test-renderer, cli*, `engines.node`)
- Modify: `README.md` (Node requirement line, if it needs correcting to match)
- Modify: native files touched by the upgrade diff

- [ ] **Step 1: Bump versions in package.json**

```json
"react": "19.1.4",
"react-native": "0.81.6",
```
devDependencies:
```json
"@react-native/babel-preset": "0.81.6",
"@react-native/eslint-config": "0.81.6",
"@react-native/metro-config": "0.81.6",
"@react-native/typescript-config": "0.81.6",
"@react-native-community/cli": "20.0.0",
"@react-native-community/cli-platform-android": "20.0.0",
"@react-native-community/cli-platform-ios": "20.0.0",
"@types/react": "^19.1.4",
"@types/react-test-renderer": "^19.1.4",
"react-test-renderer": "19.1.4",
```
`engines` block:
```json
"engines": {
  "node": ">=20.19.4"
},
```

- [ ] **Step 2: Confirm README's Node requirement already matches or fix it**

`README.md` currently states "Node.js >= 20" under Requirements — update it to "Node.js >= 20.19.4" to match the real floor exactly.

- [ ] **Step 3: Install and apply the native upgrade diff**

```bash
yarn install
npx react-native upgrade 0.81.6
cd ios && pod install --repo-update && cd ..
```

- [ ] **Step 4: Verify**

```bash
yarn lint
npx tsc --noEmit
yarn test
yarn ios
yarn android
```

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "chore: upgrade to react-native 0.81.6, raise node engine floor to >=20.19.4"
```

---

### Task 7: Upgrade to react-native 0.82.1 (react-native-screens latest)

RN 0.82 is the version where `react-native-screens`'s latest release (`4.25.2`) becomes installable — its own `peerDependencies` require `react-native: ">=0.82.0"`. This is the first opportunity to bump it, so do it now rather than waiting for the final sweep.

**Files:**
- Modify: `package.json` (react-native, @react-native/*, react-native-screens)
- Modify: native files touched by the upgrade diff

- [ ] **Step 1: Bump versions in package.json**

```json
"react-native": "0.82.1",
```
devDependencies:
```json
"@react-native/babel-preset": "0.82.1",
"@react-native/eslint-config": "0.82.1",
"@react-native/metro-config": "0.82.1",
"@react-native/typescript-config": "0.82.1",
```
dependencies:
```json
"react-native-screens": "^4.25.2",
```
(react stays 19.1.4 — 0.82.1's peer is `^19.1.4`; cli stays 20.0.0 — unchanged.)

- [ ] **Step 2: Install and apply the native upgrade diff**

```bash
yarn install
npx react-native upgrade 0.82.1
cd ios && pod install --repo-update && cd ..
```

- [ ] **Step 3: Verify, with extra attention to navigation**

```bash
yarn lint
npx tsc --noEmit
yarn test
yarn ios
yarn android
```
Since `react-native-screens` jumped several majors (4.4→4.25), specifically re-check bottom-tab navigation transitions and that no screen renders blank or double-mounts.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "chore: upgrade to react-native 0.82.1, bump react-native-screens to 4.25.2"
```

---

### Task 8: Upgrade to react-native 0.83.10

**Files:**
- Modify: `package.json` (react-native, @react-native/*, react, react-test-renderer)
- Modify: native files touched by the upgrade diff

- [ ] **Step 1: Bump versions in package.json**

```json
"react": "19.2.0",
"react-native": "0.83.10",
```
devDependencies:
```json
"@react-native/babel-preset": "0.83.10",
"@react-native/eslint-config": "0.83.10",
"@react-native/metro-config": "0.83.10",
"@react-native/typescript-config": "0.83.10",
"react-test-renderer": "19.2.0",
```
(`@types/react`/`@types/react-test-renderer` stay `^19.1.4` — 0.83's peer floor for types is only `^19.1.1`, already satisfied; cli stays 20.0.0.)

- [ ] **Step 2: Install and apply the native upgrade diff**

```bash
yarn install
npx react-native upgrade 0.83.10
cd ios && pod install --repo-update && cd ..
```

- [ ] **Step 3: Verify**

```bash
yarn lint
npx tsc --noEmit
yarn test
yarn ios
yarn android
```

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "chore: upgrade to react-native 0.83.10"
```

---

### Task 9: Upgrade to react-native 0.84.1

**Files:**
- Modify: `package.json` (react-native, @react-native/*, react, react-test-renderer, cli*)
- Modify: native files touched by the upgrade diff

- [ ] **Step 1: Bump versions in package.json**

```json
"react": "19.2.3",
"react-native": "0.84.1",
```
devDependencies:
```json
"@react-native/babel-preset": "0.84.1",
"@react-native/eslint-config": "0.84.1",
"@react-native/metro-config": "0.84.1",
"@react-native/typescript-config": "0.84.1",
"@react-native-community/cli": "20.1.0",
"@react-native-community/cli-platform-android": "20.1.0",
"@react-native-community/cli-platform-ios": "20.1.0",
"react-test-renderer": "19.2.3",
```

- [ ] **Step 2: Install and apply the native upgrade diff**

```bash
yarn install
npx react-native upgrade 0.84.1
cd ios && pod install --repo-update && cd ..
```

Note: RN 0.84's official template also raises its own suggested Node floor to `>=22.11.0`, but this is stricter than react-native's actual published `engines.node` requirement — leave `package.json`'s `engines.node` at `>=20.19.4` here (still accurate per the npm registry) and only adopt the final multi-range string at Task 10, where it's confirmed on the package itself.

- [ ] **Step 3: Verify**

```bash
yarn lint
npx tsc --noEmit
yarn test
yarn ios
yarn android
```

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "chore: upgrade to react-native 0.84.1"
```

---

### Task 10: Upgrade to react-native 0.85.3

**Files:**
- Modify: `package.json` (react-native, @react-native/*, `engines.node`)
- Modify: native files touched by the upgrade diff

- [ ] **Step 1: Bump versions in package.json**

```json
"react-native": "0.85.3",
```
devDependencies:
```json
"@react-native/babel-preset": "0.85.3",
"@react-native/eslint-config": "0.85.3",
"@react-native/metro-config": "0.85.3",
"@react-native/typescript-config": "0.85.3",
```
`engines` block (react-native's own published floor as of 0.85.3):
```json
"engines": {
  "node": "^20.19.4 || ^22.13.0 || ^24.3.0 || >=25.0.0"
},
```
(react stays 19.2.3, cli stays 20.1.0 — unchanged at this version.)

- [ ] **Step 2: Update README to match the new engine string**

Change the README's Requirements line to: "Node.js `^20.19.4 || ^22.13.0 || ^24.3.0 || >=25.0.0`".

- [ ] **Step 3: Install and apply the native upgrade diff**

```bash
yarn install
npx react-native upgrade 0.85.3
cd ios && pod install --repo-update && cd ..
```

- [ ] **Step 4: Verify**

```bash
yarn lint
npx tsc --noEmit
yarn test
yarn ios
yarn android
```

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "chore: upgrade to react-native 0.85.3, finalize node engine range"
```

---

### Task 11: Upgrade to react-native 0.86.0 (final RN version)

**Files:**
- Modify: `package.json` (react-native, @react-native/*, react, react-test-renderer, @types/react, @types/react-test-renderer, cli*)
- Modify: native files touched by the upgrade diff

- [ ] **Step 1: Bump versions in package.json**

```json
"react": "19.2.7",
"react-native": "0.86.0",
```
devDependencies:
```json
"@react-native/babel-preset": "0.86.0",
"@react-native/eslint-config": "0.86.0",
"@react-native/metro-config": "0.86.0",
"@react-native/typescript-config": "0.86.0",
"@react-native-community/cli": "20.2.0",
"@react-native-community/cli-platform-android": "20.2.0",
"@react-native-community/cli-platform-ios": "20.2.0",
"@types/react": "19.2.17",
"@types/react-test-renderer": "^19.1.0",
"react-test-renderer": "19.2.7",
```

- [ ] **Step 2: Install and apply the native upgrade diff**

```bash
yarn install
npx react-native upgrade 0.86.0
cd ios && pod install --repo-update && cd ..
```

- [ ] **Step 3: Verify**

```bash
yarn lint
npx tsc --noEmit
yarn test
yarn ios
yarn android
```
Expected: all green. `react-native` is now at 0.86.0 — the RN-version portion of the upgrade is complete. The remaining tasks bump third-party native modules that were blocked on this.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "chore: upgrade to react-native 0.86.0"
```

---

### Task 12: Reanimated 4 + react-native-worklets + Gesture Handler 3 (coupled major bump)

> **STATUS UPDATE (2026-07-08): this task's scope was completed early, folded into Task 9.** Task 9 (RN 0.83.10 -> 0.84.1) hit a genuine, non-patchable native compile break in `react-native-reanimated@3.19.5` against RN 0.84.1 (RN 0.84's Hermes package dropped the legacy inspector headers reanimated 3.x's C++ code depended on — the code was removed entirely in reanimated's 3->4 rewrite, so no 3.x patch could fix it). The only real fix was this task's planned migration, done two tasks early: reanimated bumped to 4.4.0 (not yet 4.5.1 — that was the earliest version confirmed compatible with RN 0.84.1 at the time; may need reconfirming/bumping once RN reaches 0.86.0, see below), new peer `react-native-worklets` 0.9.0 (not yet 0.10.x, same reason), `react-native-gesture-handler` bumped to 3.0.2 (matches this task's target), plus a `@gorhom/bottom-sheet` floor bump to `^5.1.7` and one `src/ui/ThemeToggler/ThemeToggler.tsx` source fix (swapped to gesture-handler's `TouchableOpacity` + `cssInterop` registration) that turned out to be necessary for touch handling under the new stack. User explicitly approved folding this scope into Task 9 rather than reverting it. Full verified root-cause chain is in `.superpowers/sdd/task-9-report.md`; review outcome in `.superpowers/sdd/progress.md`'s Task 9 entry.
>
> **When execution reaches this task in sequence** (after Task 11/RN 0.86.0), do not redo this migration — instead just verify/reconcile: (1) re-check whether `react-native-reanimated` and `react-native-worklets` can now be bumped from 4.4.0/0.9.0 to this task's originally-targeted 4.5.1/0.10.x (or later) now that RN is at 0.86.0, since only the RN-0.84-era compatibility was confirmed at pin time; (2) confirm `babel.config.js`'s plugin path and `jest.config.js`'s resolver (both already applied in Task 9) are still correct; (3) re-run the gesture-driven smoke test (bottom sheet open/drag/dismiss) once more at RN 0.86.0 as a final confirmation, not a first-time check.

`react-native-reanimated@4.5.1`'s `peerDependencies` require `react-native: "0.83 - 0.86"` and a new peer, `react-native-worklets: "0.10.x"` — this couldn't be installed before Task 11. Reanimated 4 also moves its Babel plugin into the new `react-native-worklets` package. `react-native-gesture-handler@3.0.2` is bumped in the same task because it's the version released alongside Reanimated 4's New-Architecture-only worklets runtime, and this repo's `@gorhom/bottom-sheet` depends on both (its own peer accepts `react-native-reanimated: ">=3.16.0 || >=4.0.0-"` and `react-native-gesture-handler: ">=2.16.1"`, so both are compatible).

**Files:**
- Modify: `package.json` (react-native-reanimated, react-native-gesture-handler, add react-native-worklets)
- Modify: `babel.config.js` (plugin rename)
- Modify: native files as needed (pod install regenerates `Podfile.lock`)

- [ ] **Step 1: Bump dependencies in package.json**

```json
"react-native-gesture-handler": "^3.0.2",
"react-native-reanimated": "^4.5.1",
"react-native-worklets": "^0.10.2",
```
(add `react-native-worklets` as a new entry in `dependencies`, alphabetically placed.)

- [ ] **Step 2: Update babel.config.js — the Reanimated Babel plugin moved packages**

Current:
```js
module.exports = {
  presets: ['module:@react-native/babel-preset', 'nativewind/babel'],
  plugins: [
    'react-native-reanimated/plugin',
    [
      'module:react-native-dotenv',
      {
        moduleName: '@env',
        path: '.env',
        blacklist: null,
        whitelist: null,
        safe: false,
        allowUndefined: true,
      },
    ],
  ],
};
```
New:
```js
module.exports = {
  presets: ['module:@react-native/babel-preset', 'nativewind/babel'],
  plugins: [
    'react-native-worklets/plugin',
    [
      'module:react-native-dotenv',
      {
        moduleName: '@env',
        path: '.env',
        blacklist: null,
        whitelist: null,
        safe: false,
        allowUndefined: true,
      },
    ],
  ],
};
```
(The Reanimated/Worklets Babel plugin must remain the last plugin in the array, same as before — only the package name changes.)

- [ ] **Step 3: Install and rebuild native**

```bash
yarn install
cd ios && pod install --repo-update && cd ..
```

- [ ] **Step 4: Verify, with focused attention on gesture-driven UI**

```bash
yarn lint
npx tsc --noEmit
yarn test
yarn ios
yarn android
```
Beyond the standard smoke test (home screen, tab nav, theme toggle), specifically open and close the `@gorhom/bottom-sheet` component wherever it's used in `src/` — drag it, snap it, dismiss it — since this is the component most exposed to the Reanimated/Gesture-Handler major bump. If TypeScript surfaces errors from removed/renamed Reanimated 3 APIs (check any direct `react-native-reanimated` imports beyond `AppProvider.tsx`/`ThemeToggler.tsx`), consult the Reanimated 4 migration notes on the package's GitHub releases page and update the call site — do not silence with `@ts-ignore`.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "chore: upgrade react-native-reanimated to v4, add react-native-worklets, bump gesture-handler to v3"
```

---

### Task 13: MMKV v4 + react-native-nitro-modules

`react-native-mmkv@4.3.2` adds a new required peer, `react-native-nitro-modules`, reflecting MMKV's move to the Nitro Modules framework. This repo directly uses `MMKV` and `useMMKV` from `react-native-mmkv` in `src/storage/storage.ts` and `src/hooks/useThemeHandler.ts`.

**Files:**
- Modify: `package.json` (react-native-mmkv, add react-native-nitro-modules)
- Verify (no expected changes, but check): `src/storage/storage.ts`, `src/hooks/useThemeHandler.ts`

- [ ] **Step 1: Bump dependencies in package.json**

```json
"react-native-mmkv": "^4.3.2",
"react-native-nitro-modules": "^0.36.1",
```
(add `react-native-nitro-modules` as a new entry in `dependencies`, alphabetically placed.)

- [ ] **Step 2: Install and rebuild native**

```bash
yarn install
cd ios && pod install --repo-update && cd ..
```

- [ ] **Step 3: Verify MMKV usage still compiles and works**

```bash
npx tsc --noEmit
```
If this errors on `new MMKV()` in `storage.ts` or `useMMKV()` in `useThemeHandler.ts`, check the MMKV v4 changelog on its GitHub releases page for the exact constructor/hook signature change and update both call sites to match — these are the only two files in `src/` that touch MMKV.

- [ ] **Step 4: Full verification**

```bash
yarn lint
yarn test
yarn ios
yarn android
```
Specifically toggle the theme (light/dark/system) via the theme toggler, then fully reload the app (not just fast refresh) and confirm the previously-selected theme persists — this exercises the exact MMKV read/write path.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "chore: upgrade react-native-mmkv to v4, add react-native-nitro-modules"
```

---

### Task 14: Remaining third-party and tooling sweep

Everything else with a wide (`*`) peer range that wasn't gated by an RN version floor, bumped to latest now that 0.86.0 is stable. Tailwind is handled as an explicit attempt-with-fallback, not a blind bump, because this repo's `tailwind.config.js` uses the classic v3 JS-config + `presets: [require('nativewind/preset')]` pattern, and Nativewind 4.x's documented support target is Tailwind v3 even though its `peerDependencies` string (`>3.3.0`) technically doesn't cap the major version.

**Files:**
- Modify: `package.json` (all dependency/devDependency version bumps below)
- Modify (conditionally): `tailwind.config.js` / `postcss.config.js` — only if the Tailwind v4 attempt is kept

- [ ] **Step 1: Bump straightforward dependencies (all satisfy existing or updated ranges, no API changes expected)**

dependencies:
```json
"@gorhom/bottom-sheet": "^5.2.14",
"@klarna/react-native-vector-drawable": "^0.5.1",
"@react-navigation/bottom-tabs": "^7.18.7",
"@react-navigation/elements": "^2.9.29",
"@react-navigation/native": "^7.3.7",
"@react-navigation/native-stack": "^7.17.9",
"nativewind": "^4.2.6",
"react-native-paper": "^5.15.3",
"react-native-vector-icons": "^10.3.0",
"react-native-vector-image": "^0.6.1",
"zustand": "^5.0.14",
```
devDependencies:
```json
"@babel/core": "^7.29.7",
"@babel/preset-env": "^7.29.7",
"@babel/runtime": "^7.29.7",
"babel-jest": "^29.7.0",
"eslint": "^9.39.4",
"jest": "^29.7.0",
"prettier": "^3.9.4",
"typescript": "^6.0.3",
```
(`eslint` and `typescript` are validated against `@react-native/eslint-config@0.86.0`'s own peer ranges — `eslint: "^8.0.0 || ^9.0.0"` and `@typescript-eslint` v8's `typescript: ">=4.8.4 <6.1.0"` — both explicitly allow these versions. `jest`/`babel-jest` stay on the 29.x line because `@react-native/jest-preset@0.86.0` peers on `jest-environment-node: "^29.7.0"`, not 30.x.)

- [ ] **Step 2: Install**

```bash
yarn install
```

- [ ] **Step 3: Attempt the Tailwind v3 → v4 bump, with a defined fallback**

```json
"tailwindcss": "^4.3.2",
```
Run:
```bash
yarn install
yarn ios
```
Check specifically whether Nativewind styling still applies (background colors, dark mode via the theme toggler, spacing utility classes on any screen). If styling breaks, Metro/PostCSS errors reference the Tailwind config format, or `nativewind/preset` fails to load — **revert this one line** to the latest v3 patch instead:
```json
"tailwindcss": "^3.4.19",
```
and re-run `yarn install && yarn ios` to confirm it's back to a known-good state. Do not attempt a deeper Tailwind v4 config migration (CSS-first `@theme` config) as part of this task — that's a Nativewind v5-era migration, out of scope here.

- [ ] **Step 4: Full verification**

```bash
yarn lint
npx tsc --noEmit
yarn test
yarn ios
yarn android
```
Manually exercise: bottom-tab navigation, theme toggler, the bottom sheet, and any vector-icon/vector-image rendered on screen (icons are a common silent-breakage point on major version bumps).

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "chore: bump remaining third-party dependencies and dev tooling to latest compatible versions"
```

---

### Task 15: Final reconciliation, changelog, and regression pass

**Files:**
- Modify: `changelog.md`
- Modify: `package.json` (only if Step 1 finds a stray version mismatch)
- Verify: `README.md`

- [ ] **Step 1: Confirm package.json has no leftover stale version references**

```bash
grep -n "0.76\|18.3.1\|18.2" package.json
```
Expected: no output (or only incidental matches, e.g. inside an unrelated string). If anything shows up, fix it — it means an earlier task's bump was incomplete.

- [ ] **Step 2: Update changelog.md**

Add a new entry above the existing `## [1.0.0]` section:
```markdown
## [Unreleased]

### Changed

- Upgraded React Native from 0.76.5 to 0.86.0
- Upgraded React from 18.3.1 to 19.2.7
- Upgraded react-native-reanimated from 3.16.6 to 4.5.1 (adds react-native-worklets peer dependency)
- Upgraded react-native-gesture-handler from 2.21.2 to 3.0.2
- Upgraded react-native-mmkv from 3.2.0 to 4.3.2 (adds react-native-nitro-modules peer dependency)
- Upgraded react-native-screens from 4.4.0 to 4.25.2
- Upgraded remaining third-party dependencies and dev tooling to latest compatible versions
- Raised minimum Node.js requirement to match react-native 0.86.0's engine range
```

- [ ] **Step 3: Re-read README.md's Requirements and Development sections top to bottom**

Confirm the Node version line and any RN-version-specific instructions match reality after all 14 prior tasks. Fix any stale mention of "0.76" or old dependency names.

- [ ] **Step 4: Full final regression pass**

```bash
yarn lint
npx tsc --noEmit
yarn test
yarn ios
yarn android
```
Run through the complete manual checklist one more time end to end: app launch, bottom-tab navigation between all tabs, theme toggler (light/dark/system + persistence across a full reload), and the bottom sheet component (open/drag/dismiss).

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "docs: update changelog and README for react-native 0.86.0 upgrade"
```

- [ ] **Step 6: Hand off**

At this point the upgrade is complete on the working branch. Follow `superpowers:finishing-a-development-branch` to decide how to integrate it (PR vs. direct merge) — do not merge or push without the user's explicit go-ahead.
