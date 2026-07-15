import React, {useEffect} from 'react';
import {PaperProvider} from 'react-native-paper';
import themeColors from '../config/rnPaper';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import {NavigationContainer} from '@react-navigation/native';
import {SafeAreaView, StatusBar, StyleSheet} from 'react-native';
import {BottomSheetModalProvider} from '@gorhom/bottom-sheet';
import {useStore} from '../store/store';

export default function AppProvider({
  children,
}: Readonly<{children: React.ReactNode}>) {
  const theme = useStore(state => state.appTheme);

  useEffect(() => {
    console.log({theme});
  }, [theme]);

  return (
    <GestureHandlerRootView>
      <BottomSheetModalProvider>
        <PaperProvider theme={themeColors}>
          <NavigationContainer>
            {/*
              Deliberately importing SafeAreaView from 'react-native' (the
              deprecated core component) with a plain `style` prop, not
              `className`:
              - nativewind 4.2.x's cssInterop dropped its registration for
                RN-core's SafeAreaView (className silently stops applying),
                so we style it directly instead of relying on cssInterop.
              - react-native-safe-area-context's own Fabric SafeAreaView
                (the "correct" replacement) hits a native SIGABRT on
                Android/New Architecture in this RN 0.86 + safe-area-context
                5.2.0 combination (RNCSafeAreaViewShadowNode::
                adjustLayoutWithState -> Style::padding ->
                StyleValuePool::getLength), independent of className vs
                style. Since react-native-safe-area-context's version is
                frozen for this task, RN-core's SafeAreaView (which still
                works reliably, including iOS safe-area insets via UIKit)
                is the safe choice here.
            */}
            <SafeAreaView
              style={[
                styles.container,
                {backgroundColor: theme === 'dark' ? '#0f172a' : '#ffffff'},
              ]}>
              <StatusBar
                barStyle={theme === 'dark' ? 'light-content' : 'dark-content'}
                backgroundColor={theme === 'dark' ? 'black' : 'white'}
              />
              {children}
            </SafeAreaView>
          </NavigationContainer>
        </PaperProvider>
      </BottomSheetModalProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
