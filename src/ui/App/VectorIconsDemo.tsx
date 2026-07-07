import {View} from 'react-native';
import React from 'react';
import MaterialIconsRaw from 'react-native-vector-icons/MaterialIcons';
import SectionHeader from './SectionHeader';

// `@types/react-native-vector-icons` resolves a nested, newer `@types/react`
// copy than the one this project uses, so the icon class's instance type is
// not structurally assignable to this project's `JSX.Element`. Re-type the
// component locally against this project's own React types rather than
// changing any dependency version.
const MaterialIcons = MaterialIconsRaw as unknown as React.ComponentType<{
  name: string;
  size?: number;
  color?: string;
}>;

export default function VectorIconsDemo() {
  return (
    <View className="flex justify-center gap-5">
      <SectionHeader title="React Native Vector Icons" />
      <View className="flex flex-row justify-center gap-5">
        <MaterialIcons name="rocket-launch" size={40} color="purple" />
        <MaterialIcons name="rocket-launch" size={40} color="red" />
        <MaterialIcons name="rocket-launch" size={40} color="orange" />
      </View>
    </View>
  );
}
