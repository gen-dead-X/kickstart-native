# React Native Upgrade: 0.76.5 → 0.86.0

## Goal & Scope

Upgrade `kickstart-native-cli`'s React Native boilerplate from 0.76.5 to the
latest stable 0.86.0, fully incrementally, keeping New Architecture and Hermes
enabled (already the default here), and bring all third-party native-module
dependencies to their latest compatible versions.

This repo is the source for a boilerplate template (`npx kickstart-native-cli
init`), not a standalone app with business logic — so correctness and a clean,
bisectable upgrade history matter more than speed.

### In scope

- `react-native` + all `@react-native/*` packages, version-by-version
  (0.76 → 0.77 → ... → 0.86)
- Native project files (`ios/`, `android/`) via `npx react-native upgrade` /
  React Native Upgrade Helper diffs at each step
- Third-party deps: reanimated, gesture-handler, screens,
  safe-area-context, react-navigation (all packages), mmkv, bottom-sheet,
  nativewind, vector-icons, vector-drawable, vector-image, zustand, and dev
  tooling (TypeScript, ESLint, Jest, Prettier configs tied to `@react-native/*`)
- `engines.node` / README node version reconciled with RN 0.86's actual
  minimum
- Full iOS + Android build & run after every single version bump

### Out of scope

- New features, refactors of `src/`, or changes to app behavior
- Migrating build systems (e.g., no Bun/pnpm switch) — staying on Yarn 3.6.4
  unless it blocks the upgrade
- The `kickstart-native-cli` generator tool itself (lives outside this repo) —
  not touched unless separately requested

## Step-by-step approach

### Per-version loop

Repeated for each intermediate version (0.77, 0.78, 0.79, 0.80, 0.81, 0.82,
0.83, 0.84, 0.85, 0.86):

1. Bump `react-native` and all `@react-native/*` packages to that exact
   version in `package.json`.
2. Run `npx react-native upgrade` (or apply the React Native Upgrade Helper
   diff for that exact from→to pair) to update native project files in
   `ios/` and `android/` — resolve conflicts by hand where needed.
3. `yarn install`, `pod install` (with `deintegrate`/`repo-update` if
   needed), Gradle sync.
4. Build & run on iOS simulator and Android emulator — smoke-test app
   launch, navigation, theme toggle, and bottom sheet (the features
   actually wired up in this boilerplate).
5. Fix anything broken at *this* version specifically (deprecated APIs,
   codegen changes, etc.) before moving to the next version — never carry a
   known-broken step forward.
6. Commit as its own commit (`chore: upgrade to react-native 0.7X`), so the
   history stays clean and bisectable.

### Folding in third-party dependencies

Rather than bumping every third-party dependency up front, each is bumped at
the first version-step where RN's New Architecture/codegen requirements
actually need it, always to the latest stable release:

- **reanimated (3.16 → 4.x) + gesture-handler (2.21 → 3.x)**: handled as one
  coupled step, since their majors released together for New Architecture-only
  support (Reanimated 4 drops old-architecture support and introduces a
  separate `react-native-worklets` peer dependency). Done at whichever RN
  version first requires it — likely mid-path, around when bridgeless mode
  became the default (~0.80/0.81) — with extra manual smoke-testing of
  gesture-driven UI (bottom sheet) since these are breaking majors, not
  routine bumps.
- **screens, safe-area-context, react-navigation, mmkv, bottom-sheet,
  vector-icons, vector-drawable, vector-image, nativewind**: bumped
  opportunistically per-step when release notes indicate an RN-version
  requirement; otherwise all swept to latest at the final 0.86 checkpoint.
- **TypeScript/ESLint/Jest/Prettier tooling**: aligned to whatever
  `@react-native/typescript-config` and `@react-native/eslint-config` require
  at 0.86.

### Rollback strategy

Each version bump is its own commit, so a broken step can always be
`git revert`ed back to the last known-good version without losing prior
progress.

## Risks & Definition of Done

### Key risk areas

- **Reanimated 4 / gesture-handler 3 majors** — the largest source of
  potential breakage; gets its own checkpoint and, if needed, its own revert
  point should it destabilize the bottom sheet or other gesture-driven UI.
- **`@klarna/react-native-vector-drawable`** and **`react-native-vector-image`**
  — niche, low-adoption packages. Both are still actively maintained (last
  published within the last ~4 months as of this writing) so should keep
  pace, but if either fails to build against New Architecture/codegen at some
  version, flag it and consider dropping/replacing it rather than blocking
  the whole upgrade.
- **Yarn 3.6.4 / Node version** — `engines.node` currently says `>=18` while
  the README already says `>=20`; RN 0.86's actual minimum will be confirmed
  and both reconciled to match.
- **Nativewind 4.x / Tailwind 3.x** compatibility with RN 0.86's Metro config
  changes.

### Definition of done

- `package.json` shows `react-native: 0.86.0` and matching `@react-native/*`
  versions
- All third-party deps at latest compatible versions (documented in the
  final commit/changelog)
- iOS app builds and runs on simulator; Android app builds and runs on
  emulator
- Existing screens/features (theme toggle, bottom nav, bottom sheet) work
  with no regressions
- `yarn lint`, `yarn test`, and `tsc --noEmit` all pass
- `changelog.md` updated noting the RN 0.86 upgrade
- One commit per RN version bump, clean bisectable history
