/**
 * @format
 */

import 'react-native';
import React from 'react';
import App from '../src/App';

// Note: import explicitly to use the types shipped with jest.
import {expect, it, jest} from '@jest/globals';

// Note: test renderer must be required after react-native.
import renderer, {act} from 'react-test-renderer';

// react-native-safe-area-context's real SafeAreaProvider renders nothing until
// the native side reports window metrics, which never happens under Jest — so
// without its own shipped mock the whole tree below the provider would be
// empty and this test would assert nothing meaningful.
jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);

jest.useFakeTimers();

type TestNode = {
  type: string;
  props: Record<string, unknown>;
  children: (TestNode | string)[] | null;
};

function findByType(
  node: TestNode | string | null,
  type: string,
): TestNode | null {
  if (node == null || typeof node === 'string') {
    return null;
  }
  if (node.type === type) {
    return node;
  }
  for (const child of node.children ?? []) {
    const match = findByType(child, type);
    if (match) {
      return match;
    }
  }
  return null;
}

it('renders correctly', async () => {
  let tree: renderer.ReactTestRenderer | undefined;
  await act(async () => {
    tree = renderer.create(<App />);
  });

  const root = tree!.toJSON() as TestNode | null;
  expect(root).not.toBeNull();

  // The app root must be react-native-safe-area-context's SafeAreaView
  // (host component `RNCSafeAreaView`), not React Native core's deprecated
  // `RCTSafeAreaView`: core's is a no-op plain View on Android (which now
  // matters because targetSdkVersion 36 forces edge-to-edge), and nativewind's
  // cssInterop only registers the safe-area-context one — pointing `className`
  // at core's version silently drops all styling and renders a blank screen.
  const safeAreaView = findByType(root, 'RNCSafeAreaView');
  expect(safeAreaView).not.toBeNull();

  // ...and it must actually carry its styling. `flex-1` is what gives the
  // whole app its height; losing it collapses every screen to zero height.
  expect(safeAreaView!.props.className).toEqual(
    expect.stringContaining('flex-1'),
  );

  // Guard against the app root rendering an empty shell: the navigation stack
  // must be mounted underneath the safe area view.
  expect(findByType(safeAreaView, 'RNSScreenStack')).not.toBeNull();
});
