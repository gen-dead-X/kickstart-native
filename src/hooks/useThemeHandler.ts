import {colorScheme} from 'nativewind';
import {useEffect} from 'react';
import {Appearance} from 'react-native';
import {useStore, StoreState} from '../store/store';
import {useMMKV} from 'react-native-mmkv';

export default function useThemeHandler() {
  const theme = useStore((state: StoreState) => state.theme);
  const setTheme = useStore((state: StoreState) => state.setTheme);
  const setAppTheme = useStore((state: StoreState) => state.setAppTheme);
  const storage = useMMKV();

  // Handle theme changes
  useEffect(() => {
    const handleThemeChange = () => {
      if (theme === 'system') {
        console.log('Getting Color Scheme');
        const systemTheme = Appearance.getColorScheme();
        console.log('Set System ThemeContext', {systemTheme});
        // RN 0.82 widened the return type to also include 'unspecified'
        // (Android's "no preference" report) alongside null/undefined;
        // treat all of those as the 'light' fallback, same as before.
        const resolvedTheme = systemTheme === 'dark' ? 'dark' : 'light';
        colorScheme.set(resolvedTheme);
        setAppTheme(resolvedTheme);
      } else {
        colorScheme.set(theme);
        setAppTheme(theme);
      }

      storage.set('theme', theme);
    };

    handleThemeChange();

    const listener = Appearance.addChangeListener(
      ({colorScheme: newColorScheme}) => {
        if (theme === 'system') {
          const resolvedTheme = newColorScheme === 'dark' ? 'dark' : 'light';
          colorScheme.set(resolvedTheme);
          setAppTheme(resolvedTheme);
        }
      },
    );

    return () => {
      listener.remove();
    };
  }, [theme, setAppTheme, storage]);

  return {theme, setTheme};
}
