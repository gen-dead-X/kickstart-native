import React, {useEffect} from 'react';
import {PaperProvider} from 'react-native-paper';
import themeColors from '../config/rnPaper';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import {NavigationContainer} from '@react-navigation/native';
import {StatusBar} from 'react-native';
import {
  SafeAreaProvider,
  SafeAreaView,
} from 'react-native-safe-area-context';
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
    <SafeAreaProvider>
      <GestureHandlerRootView>
        <BottomSheetModalProvider>
          <PaperProvider theme={themeColors}>
            <NavigationContainer>
              {/*
                SafeAreaView comes from react-native-safe-area-context, not
                react-native: RN core's SafeAreaView is deprecated as of RN
                0.86 and is a plain View on Android (iOS-only insets), which
                matters now that Android targetSdkVersion 36 forces
                edge-to-edge. This component is also the one nativewind's
                cssInterop still registers (RN core's was dropped in
                react-native-css-interop 0.2.x), so `className` applies here.
              */}
              <SafeAreaView className="flex-1 bg-white dark:bg-slate-900">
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
    </SafeAreaProvider>
  );
}
